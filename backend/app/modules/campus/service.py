import json
import secrets
from datetime import UTC, datetime
from io import BytesIO
from pathlib import Path
from uuid import UUID

from PIL import Image
from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.errors import AppError
from app.core.pagination import decode_cursor, encode_cursor
from app.core.permissions import can_announce, require_admin
from app.modules.campus.models import (
    Comment,
    CommentReaction,
    Community,
    CommunityJoinRequest,
    CommunityMember,
    Conversation,
    ConversationMember,
    Event,
    EventRsvp,
    HiddenPost,
    LostFoundListing,
    MarketplaceListing,
    MediaAsset,
    Message,
    MessageReaction,
    Notification,
    Opportunity,
    Poll,
    PollOption,
    PollVote,
    Post,
    PostReaction,
    Report,
    SavedItem,
    SavedPost,
    UserBlock,
    UserFollow,
)
from app.modules.campus.notify import notify
from app.modules.users.models import StudentProfile, UniversityVerification, User, UserPrivacySettings

PAGE_SIZE = 20
SIGNATURES = {
    "image/jpeg": lambda data: data.startswith(b"\xff\xd8\xff"),
    "image/png": lambda data: data.startswith(b"\x89PNG\r\n\x1a\n"),
    "image/webp": lambda data: data.startswith(b"RIFF") and data[8:12] == b"WEBP",
}


def _page(items: list, cursor_for) -> dict:
    next_cursor = cursor_for(items[-1]) if len(items) == PAGE_SIZE else None
    return {"items": items, "next_cursor": next_cursor}


async def blocked_ids(db: AsyncSession, user_id: UUID) -> set[UUID]:
    result = await db.execute(
        select(UserBlock).where(or_(UserBlock.blocker_id == user_id, UserBlock.blocked_id == user_id))
    )
    ids: set[UUID] = set()
    for row in result.scalars():
        ids.add(row.blocked_id if row.blocker_id == user_id else row.blocker_id)
    return ids


async def load_user(db: AsyncSession, user_id: UUID) -> User:
    result = await db.execute(select(User).where(User.id == user_id, User.deleted_at.is_(None)))
    user = result.scalar_one_or_none()
    if user is None:
        raise AppError(404, "not_found", "That account was not found.")
    return user


async def profile_payload(db: AsyncSession, viewer: User, target: User) -> dict:
    profile = await db.get(StudentProfile, target.id)
    privacy = await db.get(UserPrivacySettings, target.id)
    following = await db.execute(
        select(UserFollow).where(UserFollow.follower_id == viewer.id, UserFollow.followee_id == target.id)
    )
    followers = await db.scalar(select(func.count()).select_from(UserFollow).where(UserFollow.followee_id == target.id))
    own = viewer.id == target.id
    show_academic = own or (privacy.show_academic_info if privacy else True)
    show_roll = own or (privacy.show_roll_number if privacy else False)
    return {
        "id": str(target.id),
        "full_name": target.full_name,
        "role": target.role,
        "email": target.email if own else None,
        "bio": profile.bio if profile else None,
        "skills": profile.skills if profile else None,
        "interests": profile.interests if profile else None,
        "avatar_url": profile.avatar_url if profile else None,
        "cover_url": profile.cover_url if profile else None,
        "department": profile.department if profile and show_academic else None,
        "degree_program": profile.degree_program if profile and show_academic else None,
        "semester": profile.semester if profile and show_academic else None,
        "admission_batch": profile.admission_batch if profile and show_academic else None,
        "roll_number": profile.roll_number if profile and show_roll else None,
        "verification_status": profile.verification_status if profile else "unverified",
        "following": following.scalar_one_or_none() is not None,
        "follower_count": followers or 0,
        "is_self": own,
    }


async def update_profile(db: AsyncSession, user: User, payload: dict) -> dict:
    profile = await db.get(StudentProfile, user.id)
    if profile is None:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)
    if payload.get("full_name"):
        user.full_name = payload["full_name"].strip()
    for field in ("bio", "skills", "interests", "avatar_url", "cover_url"):
        if field in payload:
            setattr(profile, field, payload[field])
    if profile.verification_status != "verified":
        for field in ("department", "degree_program", "semester", "admission_batch", "roll_number"):
            if field in payload:
                setattr(profile, field, payload[field])
    from app.modules.classroom.service import auto_enroll_student

    await auto_enroll_student(db, user)
    await db.commit()
    return await profile_payload(db, user, user)


async def submit_verification(db: AsyncSession, user: User, payload: dict) -> dict:
    profile = await db.get(StudentProfile, user.id)
    if profile is None:
        raise AppError(400, "profile_missing", "Create your profile before verification.")
    existing = await db.execute(select(UniversityVerification).where(UniversityVerification.user_id == user.id))
    record = existing.scalar_one_or_none()
    if record is None:
        record = UniversityVerification(user_id=user.id, **payload)
        db.add(record)
    else:
        for key, value in payload.items():
            setattr(record, key, value)
        record.status = "pending"
        record.reviewed_at = None
    for key, value in payload.items():
        setattr(profile, key, value)
    profile.verification_status = "pending"
    from app.modules.classroom.service import auto_enroll_student

    await auto_enroll_student(db, user)
    await db.commit()
    return {"status": "pending"}


async def review_verification(db: AsyncSession, admin: User, user_id: UUID, approve: bool) -> dict:
    require_admin(admin)
    record = (
        await db.execute(select(UniversityVerification).where(UniversityVerification.user_id == user_id))
    ).scalar_one_or_none()
    profile = await db.get(StudentProfile, user_id)
    if record is None or profile is None:
        raise AppError(404, "not_found", "No verification request was found.")
    record.status = "verified" if approve else "rejected"
    record.reviewed_at = datetime.now(UTC)
    profile.verification_status = record.status
    if approve:
        student = await load_user(db, user_id)
        from app.modules.classroom.service import auto_enroll_student

        await auto_enroll_student(db, student)
    await notify(
        db,
        user_id,
        "verification",
        "University verification",
        "Your university verification was approved." if approve else "Your university verification needs another look.",
        "profile",
        user_id,
    )
    await db.commit()
    return {"status": record.status}


async def get_privacy(db: AsyncSession, user: User) -> dict:
    privacy = await db.get(UserPrivacySettings, user.id)
    if privacy is None:
        privacy = UserPrivacySettings(user_id=user.id)
        db.add(privacy)
        await db.commit()
    return {
        "profile_visibility": privacy.profile_visibility,
        "message_permission": privacy.message_permission,
        "follow_permission": privacy.follow_permission,
        "show_online_status": privacy.show_online_status,
        "show_academic_info": privacy.show_academic_info,
        "show_roll_number": privacy.show_roll_number,
    }


async def update_privacy(db: AsyncSession, user: User, payload: dict) -> dict:
    privacy = await db.get(UserPrivacySettings, user.id)
    if privacy is None:
        privacy = UserPrivacySettings(user_id=user.id)
        db.add(privacy)
    for key, value in payload.items():
        if value is not None and hasattr(privacy, key):
            setattr(privacy, key, value)
    await db.commit()
    return await get_privacy(db, user)


async def set_follow(db: AsyncSession, user: User, target_id: UUID, follow: bool) -> dict:
    if target_id == user.id:
        raise AppError(400, "invalid_follow", "You cannot follow yourself.")
    target = await load_user(db, target_id)
    privacy = await db.get(UserPrivacySettings, target.id)
    if follow and privacy and privacy.follow_permission == "nobody":
        raise AppError(403, "forbidden", "This student is not accepting follows.")
    existing = (
        await db.execute(select(UserFollow).where(UserFollow.follower_id == user.id, UserFollow.followee_id == target_id))
    ).scalar_one_or_none()
    if follow and existing is None:
        db.add(UserFollow(follower_id=user.id, followee_id=target_id))
        await notify(db, target_id, "follow", "New follower", f"{user.full_name} followed you.", "profile", user.id)
    if not follow and existing is not None:
        await db.delete(existing)
    await db.commit()
    return {"following": follow}


async def set_block(db: AsyncSession, user: User, target_id: UUID, block: bool) -> dict:
    if target_id == user.id:
        raise AppError(400, "invalid_block", "You cannot block yourself.")
    await load_user(db, target_id)
    existing = (
        await db.execute(select(UserBlock).where(UserBlock.blocker_id == user.id, UserBlock.blocked_id == target_id))
    ).scalar_one_or_none()
    if block and existing is None:
        db.add(UserBlock(blocker_id=user.id, blocked_id=target_id))
    if not block and existing is not None:
        await db.delete(existing)
    await db.commit()
    return {"blocked": block}


async def search_users(db: AsyncSession, viewer: User, query: str, department: str | None, program: str | None, batch: str | None) -> list[dict]:
    hidden = await blocked_ids(db, viewer.id)
    stmt = select(User, StudentProfile).join(StudentProfile, StudentProfile.user_id == User.id).where(
        User.deleted_at.is_(None),
        User.id.notin_(hidden) if hidden else True,
    )
    if query:
        stmt = stmt.where(User.full_name.ilike(f"%{query}%"))
    if department:
        stmt = stmt.where(StudentProfile.department == department)
    if program:
        stmt = stmt.where(StudentProfile.degree_program == program)
    if batch:
        stmt = stmt.where(StudentProfile.admission_batch == batch)
    rows = (await db.execute(stmt.limit(30))).all()
    return [
        {
            "id": str(user.id),
            "full_name": user.full_name,
            "department": profile.department if profile else None,
            "verification_status": profile.verification_status if profile else "unverified",
        }
        for user, profile in rows
    ]


async def _author_card(db: AsyncSession, user_id: UUID) -> dict:
    user = await db.get(User, user_id)
    profile = await db.get(StudentProfile, user_id)
    return {
        "id": str(user_id),
        "full_name": user.full_name if user else "Student",
        "avatar_url": profile.avatar_url if profile else None,
        "department": profile.department if profile else None,
        "verified": bool(profile and profile.verification_status == "verified"),
    }


async def post_payload(db: AsyncSession, viewer: User, post: Post) -> dict:
    likes = await db.scalar(select(func.count()).select_from(PostReaction).where(PostReaction.post_id == post.id))
    comments = await db.scalar(
        select(func.count()).select_from(Comment).where(Comment.post_id == post.id, Comment.deleted_at.is_(None))
    )
    liked = (
        await db.execute(select(PostReaction).where(PostReaction.post_id == post.id, PostReaction.user_id == viewer.id))
    ).scalar_one_or_none()
    saved = (
        await db.execute(select(SavedPost).where(SavedPost.post_id == post.id, SavedPost.user_id == viewer.id))
    ).scalar_one_or_none()
    community_name = None
    if post.community_id:
        community = await db.get(Community, post.community_id)
        community_name = community.name if community else None
    poll = await poll_payload(db, viewer, post.id)
    return {
        "id": str(post.id),
        "body": post.body,
        "post_type": post.post_type,
        "audience": post.audience,
        "media_urls": json.loads(post.media_urls) if post.media_urls else [],
        "link_url": post.link_url,
        "community_id": str(post.community_id) if post.community_id else None,
        "community_name": community_name,
        "created_at": post.created_at.isoformat(),
        "author": await _author_card(db, post.author_id),
        "like_count": likes or 0,
        "comment_count": comments or 0,
        "liked": liked is not None,
        "saved": saved is not None,
        "mine": post.author_id == viewer.id,
        "poll": poll,
    }


async def poll_payload(db: AsyncSession, viewer: User, post_id: UUID) -> dict | None:
    poll = (await db.execute(select(Poll).where(Poll.post_id == post_id))).scalar_one_or_none()
    if poll is None:
        return None
    options = (await db.execute(select(PollOption).where(PollOption.poll_id == poll.id).order_by(PollOption.position))).scalars().all()
    votes = (await db.execute(select(PollVote).where(PollVote.poll_id == poll.id))).scalars().all()
    mine = {vote.option_id for vote in votes if vote.user_id == viewer.id}
    return {
        "id": str(poll.id),
        "question": poll.question,
        "allow_multiple": poll.allow_multiple,
        "expires_at": poll.expires_at.isoformat() if poll.expires_at else None,
        "options": [
            {
                "id": str(option.id),
                "label": option.label,
                "votes": sum(1 for vote in votes if vote.option_id == option.id),
                "selected": option.id in mine,
            }
            for option in options
        ],
    }


async def create_post(db: AsyncSession, user: User, payload: dict) -> dict:
    post_type = payload.get("post_type") or "text"
    if post_type == "announcement" and not can_announce(user):
        raise AppError(403, "forbidden", "Only authorized accounts can publish announcements.")
    community_id = payload.get("community_id")
    if community_id:
        member = (
            await db.execute(
                select(CommunityMember).where(
                    CommunityMember.community_id == community_id, CommunityMember.user_id == user.id
                )
            )
        ).scalar_one_or_none()
        if member is None:
            raise AppError(403, "forbidden", "Join the community before posting there.")
    body = (payload.get("body") or "").strip()
    media_urls = payload.get("media_urls") or []
    if not body and not media_urls:
        raise AppError(422, "validation_error", "Write something or attach a photo before posting.")
    post = Post(
        author_id=user.id,
        community_id=community_id,
        body=body,
        post_type=post_type,
        audience=payload.get("audience") or ("community" if community_id else "campus"),
        media_urls=json.dumps(payload.get("media_urls") or []),
        link_url=payload.get("link_url"),
    )
    db.add(post)
    await db.flush()
    if post_type == "poll":
        options = payload.get("poll_options") or []
        if len(options) < 2:
            raise AppError(422, "validation_error", "A poll needs at least two options.")
        poll = Poll(
            post_id=post.id,
            question=payload.get("poll_question") or body,
            allow_multiple=bool(payload.get("allow_multiple")),
        )
        db.add(poll)
        await db.flush()
        for index, label in enumerate(options):
            db.add(PollOption(poll_id=poll.id, label=str(label).strip(), position=index))
    await db.commit()
    await db.refresh(post)
    return await post_payload(db, user, post)


async def get_post(db: AsyncSession, user: User, post_id: UUID) -> Post:
    post = await db.get(Post, post_id)
    if post is None or post.deleted_at is not None:
        raise AppError(404, "not_found", "That post was not found.")
    if post.author_id in await blocked_ids(db, user.id):
        raise AppError(404, "not_found", "That post was not found.")
    return post


async def update_post(db: AsyncSession, user: User, post_id: UUID, body: str) -> dict:
    post = await get_post(db, user, post_id)
    if post.author_id != user.id:
        raise AppError(403, "forbidden", "You can edit only your own posts.")
    post.body = body.strip()
    await db.commit()
    return await post_payload(db, user, post)


async def delete_post(db: AsyncSession, user: User, post_id: UUID) -> None:
    post = await get_post(db, user, post_id)
    if post.author_id != user.id and user.role not in {"university_admin", "platform_admin"}:
        raise AppError(403, "forbidden", "You can delete only your own posts.")
    post.deleted_at = datetime.now(UTC)
    await db.commit()


async def feed(db: AsyncSession, user: User, filter_name: str, cursor: str | None) -> dict:
    hidden_authors = await blocked_ids(db, user.id)
    hidden_posts = select(HiddenPost.post_id).where(HiddenPost.user_id == user.id)
    stmt = select(Post).where(Post.deleted_at.is_(None), Post.id.notin_(hidden_posts))
    if hidden_authors:
        stmt = stmt.where(Post.author_id.notin_(hidden_authors))
    if filter_name == "following":
        followees = select(UserFollow.followee_id).where(UserFollow.follower_id == user.id)
        stmt = stmt.where(Post.author_id.in_(followees))
    elif filter_name == "communities":
        memberships = select(CommunityMember.community_id).where(CommunityMember.user_id == user.id)
        stmt = stmt.where(Post.community_id.in_(memberships))
    decoded = decode_cursor(cursor)
    if decoded:
        created_at, item_id = decoded
        stmt = stmt.where(or_(Post.created_at < created_at, and_(Post.created_at == created_at, Post.id < item_id)))
    posts = (await db.execute(stmt.order_by(Post.created_at.desc(), Post.id.desc()).limit(PAGE_SIZE))).scalars().all()
    items = [await post_payload(db, user, post) for post in posts]
    return _page(items, lambda item: f"{item['created_at']}|{item['id']}")


async def set_reaction(db: AsyncSession, user: User, post_id: UUID, liked: bool) -> dict:
    post = await get_post(db, user, post_id)
    existing = (
        await db.execute(select(PostReaction).where(PostReaction.post_id == post_id, PostReaction.user_id == user.id))
    ).scalar_one_or_none()
    if liked and existing is None:
        db.add(PostReaction(post_id=post_id, user_id=user.id))
        if post.author_id != user.id:
            await notify(db, post.author_id, "reaction", "New like", f"{user.full_name} liked your post.", "post", post.id)
    if not liked and existing is not None:
        await db.delete(existing)
    await db.commit()
    return await post_payload(db, user, post)


async def set_saved(db: AsyncSession, user: User, post_id: UUID, saved: bool) -> dict:
    await get_post(db, user, post_id)
    existing = (
        await db.execute(select(SavedPost).where(SavedPost.post_id == post_id, SavedPost.user_id == user.id))
    ).scalar_one_or_none()
    if saved and existing is None:
        db.add(SavedPost(user_id=user.id, post_id=post_id))
    if not saved and existing is not None:
        await db.delete(existing)
    await db.commit()
    return {"saved": saved}


async def hide_post(db: AsyncSession, user: User, post_id: UUID) -> dict:
    await get_post(db, user, post_id)
    existing = (
        await db.execute(select(HiddenPost).where(HiddenPost.post_id == post_id, HiddenPost.user_id == user.id))
    ).scalar_one_or_none()
    if existing is None:
        db.add(HiddenPost(user_id=user.id, post_id=post_id))
        await db.commit()
    return {"hidden": True}


async def list_comments(db: AsyncSession, user: User, post_id: UUID, cursor: str | None) -> dict:
    await get_post(db, user, post_id)
    stmt = select(Comment).where(Comment.post_id == post_id, Comment.deleted_at.is_(None))
    decoded = decode_cursor(cursor)
    if decoded:
        created_at, item_id = decoded
        stmt = stmt.where(or_(Comment.created_at > created_at, and_(Comment.created_at == created_at, Comment.id > item_id)))
    comments = (await db.execute(stmt.order_by(Comment.created_at.asc(), Comment.id.asc()).limit(PAGE_SIZE))).scalars().all()
    items = []
    for comment in comments:
        likes = await db.scalar(select(func.count()).select_from(CommentReaction).where(CommentReaction.comment_id == comment.id))
        liked = (
            await db.execute(
                select(CommentReaction).where(CommentReaction.comment_id == comment.id, CommentReaction.user_id == user.id)
            )
        ).scalar_one_or_none()
        items.append(
            {
                "id": str(comment.id),
                "body": comment.body,
                "parent_id": str(comment.parent_id) if comment.parent_id else None,
                "created_at": comment.created_at.isoformat(),
                "author": await _author_card(db, comment.author_id),
                "like_count": likes or 0,
                "liked": liked is not None,
                "mine": comment.author_id == user.id,
            }
        )
    return _page(items, lambda item: f"{item['created_at']}|{item['id']}")


async def add_comment(db: AsyncSession, user: User, post_id: UUID, body: str, parent_id: UUID | None) -> dict:
    post = await get_post(db, user, post_id)
    if parent_id:
        parent = await db.get(Comment, parent_id)
        if parent is None or parent.post_id != post_id or parent.parent_id is not None:
            raise AppError(400, "invalid_reply", "Replies can go only one level deep.")
    comment = Comment(post_id=post_id, author_id=user.id, parent_id=parent_id, body=body.strip())
    db.add(comment)
    await db.flush()
    target = post.author_id
    if parent_id:
        parent = await db.get(Comment, parent_id)
        target = parent.author_id if parent else target
    if target != user.id:
        await notify(db, target, "comment", "New comment", f"{user.full_name} commented.", "post", post.id)
    await db.commit()
    await db.refresh(comment)
    return {"id": str(comment.id), "body": comment.body, "parent_id": str(parent_id) if parent_id else None}


async def edit_comment(db: AsyncSession, user: User, comment_id: UUID, body: str) -> dict:
    comment = await db.get(Comment, comment_id)
    if comment is None or comment.deleted_at is not None:
        raise AppError(404, "not_found", "That comment was not found.")
    if comment.author_id != user.id:
        raise AppError(403, "forbidden", "You can edit only your own comments.")
    comment.body = body.strip()
    await db.commit()
    return {"id": str(comment.id), "body": comment.body}


async def delete_comment(db: AsyncSession, user: User, comment_id: UUID) -> None:
    comment = await db.get(Comment, comment_id)
    if comment is None or comment.deleted_at is not None:
        raise AppError(404, "not_found", "That comment was not found.")
    if comment.author_id != user.id:
        raise AppError(403, "forbidden", "You can delete only your own comments.")
    comment.deleted_at = datetime.now(UTC)
    await db.commit()


async def like_comment(db: AsyncSession, user: User, comment_id: UUID, liked: bool) -> dict:
    comment = await db.get(Comment, comment_id)
    if comment is None or comment.deleted_at is not None:
        raise AppError(404, "not_found", "That comment was not found.")
    existing = (
        await db.execute(
            select(CommentReaction).where(CommentReaction.comment_id == comment_id, CommentReaction.user_id == user.id)
        )
    ).scalar_one_or_none()
    if liked and existing is None:
        db.add(CommentReaction(comment_id=comment_id, user_id=user.id))
    if not liked and existing is not None:
        await db.delete(existing)
    await db.commit()
    return {"liked": liked}


async def vote_poll(db: AsyncSession, user: User, post_id: UUID, option_ids: list[UUID]) -> dict:
    post = await get_post(db, user, post_id)
    poll = (await db.execute(select(Poll).where(Poll.post_id == post.id))).scalar_one_or_none()
    if poll is None:
        raise AppError(404, "not_found", "That poll was not found.")
    if poll.expires_at and poll.expires_at < datetime.now(UTC):
        raise AppError(400, "poll_closed", "This poll has closed.")
    if not poll.allow_multiple and len(option_ids) != 1:
        raise AppError(422, "validation_error", "Choose one option.")
    existing = (await db.execute(select(PollVote).where(PollVote.poll_id == poll.id, PollVote.user_id == user.id))).scalars().all()
    if existing:
        raise AppError(409, "already_voted", "You already voted in this poll.")
    valid = {
        option.id
        for option in (await db.execute(select(PollOption).where(PollOption.poll_id == poll.id))).scalars().all()
    }
    for option_id in option_ids:
        if option_id not in valid:
            raise AppError(422, "validation_error", "That poll option is not valid.")
        db.add(PollVote(poll_id=poll.id, option_id=option_id, user_id=user.id))
    await db.commit()
    return await poll_payload(db, user, post.id)


async def community_payload(db: AsyncSession, user: User, community: Community) -> dict:
    members = await db.scalar(
        select(func.count()).select_from(CommunityMember).where(CommunityMember.community_id == community.id)
    )
    membership = (
        await db.execute(
            select(CommunityMember).where(CommunityMember.community_id == community.id, CommunityMember.user_id == user.id)
        )
    ).scalar_one_or_none()
    return {
        "id": str(community.id),
        "name": community.name,
        "description": community.description,
        "category": community.category,
        "visibility": community.visibility,
        "requires_approval": community.requires_approval,
        "rules": community.rules,
        "cover_url": community.cover_url,
        "icon_url": community.icon_url,
        "member_count": members or 0,
        "joined": membership is not None,
        "role": membership.role if membership else None,
        "created_at": community.created_at.isoformat(),
    }


async def list_communities(
    db: AsyncSession,
    user: User,
    section: str | None,
    query: str | None,
    category: str | None = None,
) -> dict:
    stmt = select(Community).where(Community.deleted_at.is_(None), Community.visibility != "invite")
    if query:
        stmt = stmt.where(Community.name.ilike(f"%{query}%"))
    if category:
        stmt = stmt.where(Community.category == category)
    if section == "mine":
        memberships = select(CommunityMember.community_id).where(CommunityMember.user_id == user.id)
        stmt = select(Community).where(Community.id.in_(memberships), Community.deleted_at.is_(None))
        if query:
            stmt = stmt.where(Community.name.ilike(f"%{query}%"))
    elif section == "academic":
        stmt = stmt.where(Community.category == "Academic")
    elif section == "interest":
        stmt = stmt.where(Community.category.in_(["Interest", "Interests"]))
    elif section == "societies":
        stmt = stmt.where(Community.category.in_(["Societies", "Society"]))
    communities = (await db.execute(stmt.order_by(Community.created_at.desc()).limit(40))).scalars().all()
    items = [await community_payload(db, user, community) for community in communities]
    if section == "popular":
        items.sort(key=lambda item: item["member_count"], reverse=True)
    return {"items": items, "next_cursor": None}


async def create_community(db: AsyncSession, user: User, payload: dict) -> dict:
    created = await db.scalar(select(func.count()).select_from(Community).where(Community.created_by == user.id, Community.deleted_at.is_(None)))
    if (created or 0) >= 10 and user.role == "student":
        raise AppError(403, "limit_reached", "You can create up to 10 communities.")
    community = Community(
        name=payload["name"].strip(),
        description=payload["description"].strip(),
        category=payload["category"],
        visibility=payload.get("visibility") or "public",
        requires_approval=bool(payload.get("requires_approval")),
        rules=payload.get("rules"),
        cover_url=payload.get("cover_url"),
        icon_url=payload.get("icon_url"),
        created_by=user.id,
    )
    db.add(community)
    await db.flush()
    db.add(CommunityMember(community_id=community.id, user_id=user.id, role="owner"))
    await db.commit()
    await db.refresh(community)
    return await community_payload(db, user, community)


async def get_community(db: AsyncSession, community_id: UUID) -> Community:
    community = await db.get(Community, community_id)
    if community is None or community.deleted_at is not None:
        raise AppError(404, "not_found", "That community was not found.")
    return community


async def join_community(db: AsyncSession, user: User, community_id: UUID) -> dict:
    community = await get_community(db, community_id)
    existing = (
        await db.execute(
            select(CommunityMember).where(CommunityMember.community_id == community_id, CommunityMember.user_id == user.id)
        )
    ).scalar_one_or_none()
    if existing:
        return await community_payload(db, user, community)
    if community.visibility == "invite":
        raise AppError(403, "invite_only", "This community is invite only.")
    if community.visibility == "private" or community.requires_approval:
        request = (
            await db.execute(
                select(CommunityJoinRequest).where(
                    CommunityJoinRequest.community_id == community_id, CommunityJoinRequest.user_id == user.id
                )
            )
        ).scalar_one_or_none()
        if request is None:
            db.add(CommunityJoinRequest(community_id=community_id, user_id=user.id))
            await notify(db, community.created_by, "community", "Join request", f"{user.full_name} asked to join {community.name}.", "community", community.id)
            await db.commit()
        return {"status": "pending"}
    db.add(CommunityMember(community_id=community_id, user_id=user.id, role="member"))
    await db.commit()
    return await community_payload(db, user, community)


async def leave_community(db: AsyncSession, user: User, community_id: UUID) -> dict:
    membership = (
        await db.execute(
            select(CommunityMember).where(CommunityMember.community_id == community_id, CommunityMember.user_id == user.id)
        )
    ).scalar_one_or_none()
    if membership and membership.role != "owner":
        await db.delete(membership)
        await db.commit()
    return {"joined": False}


async def community_members(db: AsyncSession, user: User, community_id: UUID) -> list[dict]:
    await get_community(db, community_id)
    rows = (
        await db.execute(select(CommunityMember).where(CommunityMember.community_id == community_id).limit(100))
    ).scalars().all()
    items = []
    for member in rows:
        card = await _author_card(db, member.user_id)
        card["role"] = member.role
        items.append(card)
    return items


async def community_posts(db: AsyncSession, user: User, community_id: UUID) -> dict:
    community = await get_community(db, community_id)
    membership = (
        await db.execute(
            select(CommunityMember).where(CommunityMember.community_id == community_id, CommunityMember.user_id == user.id)
        )
    ).scalar_one_or_none()
    if community.visibility != "public" and membership is None:
        raise AppError(403, "forbidden", "Join this community to see its posts.")
    posts = (
        await db.execute(
            select(Post)
            .where(Post.community_id == community_id, Post.deleted_at.is_(None))
            .order_by(Post.created_at.desc())
            .limit(PAGE_SIZE)
        )
    ).scalars().all()
    return {"items": [await post_payload(db, user, post) for post in posts], "next_cursor": None}


async def event_payload(db: AsyncSession, user: User, event: Event) -> dict:
    going = await db.scalar(
        select(func.count()).select_from(EventRsvp).where(EventRsvp.event_id == event.id, EventRsvp.status == "going")
    )
    mine = (
        await db.execute(select(EventRsvp).where(EventRsvp.event_id == event.id, EventRsvp.user_id == user.id))
    ).scalar_one_or_none()
    organizer = await db.get(User, event.organizer_id)
    return {
        "id": str(event.id),
        "title": event.title,
        "description": event.description,
        "category": event.category,
        "venue": event.venue,
        "location_url": event.location_url,
        "registration_url": event.registration_url,
        "instructions": event.instructions,
        "cover_url": event.cover_url,
        "starts_at": event.starts_at.isoformat(),
        "ends_at": event.ends_at.isoformat() if event.ends_at else None,
        "featured": event.featured,
        "cancelled": event.cancelled_at is not None,
        "organizer": organizer.full_name if organizer else "PUCIT",
        "organizer_id": str(event.organizer_id),
        "participant_count": going or 0,
        "rsvp_status": mine.status if mine else None,
        "mine": event.organizer_id == user.id,
    }


async def list_events(db: AsyncSession, user: User, category: str | None, mine: bool) -> dict:
    stmt = select(Event)
    if category:
        stmt = stmt.where(Event.category == category)
    if mine:
        rsvps = select(EventRsvp.event_id).where(EventRsvp.user_id == user.id, EventRsvp.status.in_(["going", "interested"]))
        stmt = stmt.where(or_(Event.organizer_id == user.id, Event.id.in_(rsvps)))
    events = (await db.execute(stmt.order_by(Event.starts_at.asc()).limit(40))).scalars().all()
    return {"items": [await event_payload(db, user, event) for event in events], "next_cursor": None}


async def create_event(db: AsyncSession, user: User, payload: dict) -> dict:
    event = Event(
        title=payload["title"].strip(),
        description=payload["description"].strip(),
        category=payload["category"],
        venue=payload["venue"].strip(),
        location_url=payload.get("location_url"),
        registration_url=payload.get("registration_url"),
        instructions=payload.get("instructions"),
        cover_url=payload.get("cover_url"),
        starts_at=payload["starts_at"],
        ends_at=payload.get("ends_at"),
        organizer_id=user.id,
        featured=False,
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return await event_payload(db, user, event)


async def update_event(db: AsyncSession, user: User, event_id: UUID, payload: dict) -> dict:
    event = await db.get(Event, event_id)
    if event is None:
        raise AppError(404, "not_found", "That event was not found.")
    if event.organizer_id != user.id and user.role not in {"university_admin", "platform_admin"}:
        raise AppError(403, "forbidden", "Only the organizer can edit this event.")
    for key, value in payload.items():
        if value is not None and hasattr(event, key):
            setattr(event, key, value)
    await db.commit()
    return await event_payload(db, user, event)


async def cancel_event(db: AsyncSession, user: User, event_id: UUID) -> dict:
    event = await db.get(Event, event_id)
    if event is None:
        raise AppError(404, "not_found", "That event was not found.")
    if event.organizer_id != user.id:
        raise AppError(403, "forbidden", "Only the organizer can cancel this event.")
    event.cancelled_at = datetime.now(UTC)
    await db.commit()
    return await event_payload(db, user, event)


async def rsvp_event(db: AsyncSession, user: User, event_id: UUID, status: str | None) -> dict:
    event = await db.get(Event, event_id)
    if event is None or event.cancelled_at is not None:
        raise AppError(404, "not_found", "That event is not available.")
    existing = (
        await db.execute(select(EventRsvp).where(EventRsvp.event_id == event_id, EventRsvp.user_id == user.id))
    ).scalar_one_or_none()
    if status is None:
        if existing:
            await db.delete(existing)
    elif existing:
        existing.status = status
    else:
        db.add(EventRsvp(event_id=event_id, user_id=user.id, status=status))
        if event.organizer_id != user.id:
            await notify(db, event.organizer_id, "event", "New RSVP", f"{user.full_name} responded to {event.title}.", "event", event.id)
    await db.commit()
    return await event_payload(db, user, event)


async def _require_member(db: AsyncSession, user: User, conversation_id: UUID) -> ConversationMember:
    member = (
        await db.execute(
            select(ConversationMember).where(
                ConversationMember.conversation_id == conversation_id, ConversationMember.user_id == user.id
            )
        )
    ).scalar_one_or_none()
    if member is None:
        raise AppError(403, "forbidden", "You are not in this conversation.")
    return member


async def conversation_payload(db: AsyncSession, user: User, conversation: Conversation) -> dict:
    members = (
        await db.execute(select(ConversationMember).where(ConversationMember.conversation_id == conversation.id))
    ).scalars().all()
    other_name = conversation.title or "Conversation"
    if conversation.kind == "direct":
        other = next((member.user_id for member in members if member.user_id != user.id), user.id)
        other_user = await db.get(User, other)
        other_name = other_user.full_name if other_user else "Student"
    last = (
        await db.execute(
            select(Message)
            .where(Message.conversation_id == conversation.id, Message.deleted_at.is_(None))
            .order_by(Message.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    mine = next(member for member in members if member.user_id == user.id)
    unread_stmt = select(func.count()).select_from(Message).where(
        Message.conversation_id == conversation.id,
        Message.sender_id != user.id,
        Message.deleted_at.is_(None),
    )
    if mine.last_read_at:
        unread_stmt = unread_stmt.where(Message.created_at > mine.last_read_at)
    unread = await db.scalar(unread_stmt)
    return {
        "id": str(conversation.id),
        "kind": conversation.kind,
        "title": other_name,
        "last_message": last.body if last else None,
        "last_at": last.created_at.isoformat() if last else conversation.created_at.isoformat(),
        "unread_count": unread or 0,
        "member_count": len(members),
    }


async def list_conversations(db: AsyncSession, user: User) -> list[dict]:
    ids = select(ConversationMember.conversation_id).where(ConversationMember.user_id == user.id)
    conversations = (await db.execute(select(Conversation).where(Conversation.id.in_(ids)))).scalars().all()
    items = [await conversation_payload(db, user, conversation) for conversation in conversations]
    items.sort(key=lambda item: item["last_at"], reverse=True)
    return items


async def open_direct(db: AsyncSession, user: User, other_id: UUID) -> dict:
    if other_id == user.id:
        raise AppError(400, "invalid_chat", "Choose another student.")
    other = await load_user(db, other_id)
    privacy = await db.get(UserPrivacySettings, other.id)
    if privacy and privacy.message_permission == "nobody":
        raise AppError(403, "forbidden", "This student is not accepting messages.")
    if other_id in await blocked_ids(db, user.id):
        raise AppError(403, "forbidden", "You cannot message this student.")
    mine = select(ConversationMember.conversation_id).where(ConversationMember.user_id == user.id)
    theirs = select(ConversationMember.conversation_id).where(ConversationMember.user_id == other_id)
    existing = (
        await db.execute(select(Conversation).where(Conversation.kind == "direct", Conversation.id.in_(mine), Conversation.id.in_(theirs)))
    ).scalar_one_or_none()
    if existing:
        return await conversation_payload(db, user, existing)
    conversation = Conversation(kind="direct", created_by=user.id)
    db.add(conversation)
    await db.flush()
    db.add(ConversationMember(conversation_id=conversation.id, user_id=user.id, role="member"))
    db.add(ConversationMember(conversation_id=conversation.id, user_id=other_id, role="member"))
    await db.commit()
    await db.refresh(conversation)
    return await conversation_payload(db, user, conversation)


async def create_group(db: AsyncSession, user: User, title: str, member_ids: list[UUID]) -> dict:
    conversation = Conversation(kind="group", title=title.strip(), created_by=user.id)
    db.add(conversation)
    await db.flush()
    db.add(ConversationMember(conversation_id=conversation.id, user_id=user.id, role="admin"))
    for member_id in set(member_ids):
        if member_id != user.id:
            await load_user(db, member_id)
            db.add(ConversationMember(conversation_id=conversation.id, user_id=member_id, role="member"))
    await db.commit()
    await db.refresh(conversation)
    return await conversation_payload(db, user, conversation)


async def list_messages(db: AsyncSession, user: User, conversation_id: UUID) -> list[dict]:
    member = await _require_member(db, user, conversation_id)
    messages = (
        await db.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id, Message.deleted_at.is_(None))
            .order_by(Message.created_at.asc())
            .limit(100)
        )
    ).scalars().all()
    member.last_read_at = datetime.now(UTC)
    await db.commit()
    items = []
    for message in messages:
        sender = await db.get(User, message.sender_id)
        items.append(
            {
                "id": str(message.id),
                "body": message.body,
                "sender_id": str(message.sender_id),
                "sender_name": sender.full_name if sender else "Student",
                "reply_to_id": str(message.reply_to_id) if message.reply_to_id else None,
                "created_at": message.created_at.isoformat(),
                "mine": message.sender_id == user.id,
            }
        )
    return items


async def send_message(db: AsyncSession, user: User, conversation_id: UUID, body: str, reply_to_id: UUID | None) -> dict:
    await _require_member(db, user, conversation_id)
    message = Message(conversation_id=conversation_id, sender_id=user.id, body=body.strip(), reply_to_id=reply_to_id)
    db.add(message)
    await db.flush()
    members = (
        await db.execute(select(ConversationMember).where(ConversationMember.conversation_id == conversation_id))
    ).scalars().all()
    for member in members:
        if member.user_id != user.id:
            await notify(db, member.user_id, "message", "New message", f"{user.full_name}: {body.strip()[:80]}", "conversation", conversation_id)
    await db.commit()
    await db.refresh(message)
    return {
        "id": str(message.id),
        "conversation_id": str(conversation_id),
        "body": message.body,
        "sender_id": str(user.id),
        "sender_name": user.full_name,
        "created_at": message.created_at.isoformat(),
        "mine": True,
    }


async def delete_message(db: AsyncSession, user: User, message_id: UUID) -> None:
    message = await db.get(Message, message_id)
    if message is None or message.deleted_at is not None:
        raise AppError(404, "not_found", "That message was not found.")
    if message.sender_id != user.id:
        raise AppError(403, "forbidden", "You can delete only your own messages.")
    message.deleted_at = datetime.now(UTC)
    await db.commit()


async def react_message(db: AsyncSession, user: User, message_id: UUID) -> dict:
    message = await db.get(Message, message_id)
    if message is None:
        raise AppError(404, "not_found", "That message was not found.")
    await _require_member(db, user, message.conversation_id)
    existing = (
        await db.execute(
            select(MessageReaction).where(MessageReaction.message_id == message_id, MessageReaction.user_id == user.id)
        )
    ).scalar_one_or_none()
    if existing is None:
        db.add(MessageReaction(message_id=message_id, user_id=user.id))
    await db.commit()
    return {"reacted": True}


async def list_notifications(db: AsyncSession, user: User) -> dict:
    rows = (
        await db.execute(
            select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(50)
        )
    ).scalars().all()
    unread = await db.scalar(
        select(func.count()).select_from(Notification).where(Notification.user_id == user.id, Notification.read_at.is_(None))
    )
    return {
        "unread_count": unread or 0,
        "items": [
            {
                "id": str(row.id),
                "kind": row.kind,
                "title": row.title,
                "body": row.body,
                "resource_type": row.resource_type,
                "resource_id": str(row.resource_id) if row.resource_id else None,
                "read": row.read_at is not None,
                "created_at": row.created_at.isoformat(),
            }
            for row in rows
        ],
    }


async def mark_notification(db: AsyncSession, user: User, notification_id: UUID | None) -> dict:
    stmt = select(Notification).where(Notification.user_id == user.id, Notification.read_at.is_(None))
    if notification_id:
        stmt = stmt.where(Notification.id == notification_id)
    rows = (await db.execute(stmt)).scalars().all()
    now = datetime.now(UTC)
    for row in rows:
        row.read_at = now
    await db.commit()
    return {"updated": len(rows)}


async def global_search(db: AsyncSession, user: User, query: str) -> dict:
    return {
        "students": await search_users(db, user, query, None, None, None),
        "communities": (await list_communities(db, user, None, query))["items"],
        "posts": [
            await post_payload(db, user, post)
            for post in (
                await db.execute(
                    select(Post).where(Post.deleted_at.is_(None), Post.body.ilike(f"%{query}%")).limit(20)
                )
            ).scalars().all()
        ],
        "events": [
            await event_payload(db, user, event)
            for event in (await db.execute(select(Event).where(Event.title.ilike(f"%{query}%")).limit(20))).scalars().all()
        ],
        "opportunities": [
            opportunity_payload(item)
            for item in (
                await db.execute(select(Opportunity).where(Opportunity.title.ilike(f"%{query}%")).limit(20))
            ).scalars().all()
        ],
    }


def opportunity_payload(item: Opportunity) -> dict:
    return {
        "id": str(item.id),
        "title": item.title,
        "organization": item.organization,
        "description": item.description,
        "eligibility": item.eligibility,
        "deadline": item.deadline.isoformat() if item.deadline else None,
        "apply_url": item.apply_url,
        "category": item.category,
    }


async def list_opportunities(db: AsyncSession, category: str | None) -> list[dict]:
    stmt = select(Opportunity).order_by(Opportunity.created_at.desc()).limit(40)
    if category:
        stmt = stmt.where(Opportunity.category == category)
    return [opportunity_payload(item) for item in (await db.execute(stmt)).scalars().all()]


async def create_opportunity(db: AsyncSession, user: User, payload: dict) -> dict:
    if not can_announce(user) and user.role != "student":
        raise AppError(403, "forbidden", "You cannot publish opportunities.")
    item = Opportunity(publisher_id=user.id, **payload)
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return opportunity_payload(item)


def listing_payload(item: LostFoundListing | MarketplaceListing, owner_name: str) -> dict:
    data = {
        "id": str(item.id),
        "title": item.title,
        "description": item.description,
        "status": item.status,
        "image_url": item.image_url,
        "created_at": item.created_at.isoformat(),
        "owner_name": owner_name,
    }
    if isinstance(item, LostFoundListing):
        data.update(
            {
                "kind": item.kind,
                "location": item.location,
                "happened_on": item.happened_on,
                "contact_method": "Message in the app",
                "owner_id": str(item.owner_id),
            }
        )
    else:
        data.update(
            {
                "price_pkr": item.price_pkr,
                "category": item.category,
                "condition": item.condition,
                "seller_id": str(item.seller_id),
            }
        )
    return data


async def list_lost_found(db: AsyncSession) -> list[dict]:
    rows = (await db.execute(select(LostFoundListing).order_by(LostFoundListing.created_at.desc()).limit(40))).scalars().all()
    items = []
    for row in rows:
        owner = await db.get(User, row.owner_id)
        items.append(listing_payload(row, owner.full_name if owner else "Student"))
    return items


async def create_lost_found(db: AsyncSession, user: User, payload: dict) -> dict:
    item = LostFoundListing(owner_id=user.id, **payload)
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return listing_payload(item, user.full_name)


async def list_marketplace(db: AsyncSession, category: str | None) -> list[dict]:
    stmt = select(MarketplaceListing).where(MarketplaceListing.status == "available").order_by(MarketplaceListing.created_at.desc()).limit(40)
    if category:
        stmt = stmt.where(MarketplaceListing.category == category)
    rows = (await db.execute(stmt)).scalars().all()
    items = []
    for row in rows:
        seller = await db.get(User, row.seller_id)
        items.append(listing_payload(row, seller.full_name if seller else "Student"))
    return items


async def create_marketplace(db: AsyncSession, user: User, payload: dict) -> dict:
    item = MarketplaceListing(seller_id=user.id, **payload)
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return listing_payload(item, user.full_name)


async def save_item(db: AsyncSession, user: User, item_type: str, item_id: UUID, saved: bool) -> dict:
    existing = (
        await db.execute(
            select(SavedItem).where(SavedItem.user_id == user.id, SavedItem.item_type == item_type, SavedItem.item_id == item_id)
        )
    ).scalar_one_or_none()
    if saved and existing is None:
        db.add(SavedItem(user_id=user.id, item_type=item_type, item_id=item_id))
    if not saved and existing is not None:
        await db.delete(existing)
    await db.commit()
    return {"saved": saved}


async def list_saved(db: AsyncSession, user: User) -> dict:
    posts = (
        await db.execute(select(SavedPost).where(SavedPost.user_id == user.id).order_by(SavedPost.created_at.desc()))
    ).scalars().all()
    post_items = []
    for saved in posts:
        post = await db.get(Post, saved.post_id)
        if post and post.deleted_at is None:
            post_items.append(await post_payload(db, user, post))
    others = (await db.execute(select(SavedItem).where(SavedItem.user_id == user.id))).scalars().all()
    return {
        "posts": post_items,
        "items": [{"item_type": row.item_type, "item_id": str(row.item_id)} for row in others],
    }


async def create_report(db: AsyncSession, user: User, payload: dict) -> dict:
    report = Report(reporter_id=user.id, **payload)
    db.add(report)
    await db.commit()
    await db.refresh(report)
    return {"id": str(report.id), "status": report.status}


async def list_reports(db: AsyncSession, admin: User) -> list[dict]:
    require_admin(admin)
    rows = (await db.execute(select(Report).order_by(Report.created_at.desc()).limit(50))).scalars().all()
    return [
        {
            "id": str(row.id),
            "target_type": row.target_type,
            "target_id": str(row.target_id),
            "reason": row.reason,
            "details": row.details,
            "status": row.status,
            "created_at": row.created_at.isoformat(),
        }
        for row in rows
    ]


async def resolve_report(db: AsyncSession, admin: User, report_id: UUID, action: str, note: str | None) -> dict:
    require_admin(admin)
    report = await db.get(Report, report_id)
    if report is None:
        raise AppError(404, "not_found", "That report was not found.")
    report.status = "resolved"
    from app.modules.campus.models import AdminAuditLog, ModerationAction

    db.add(
        ModerationAction(
            report_id=report.id,
            actor_id=admin.id,
            action=action,
            target_type=report.target_type,
            target_id=report.target_id,
            note=note,
        )
    )
    db.add(AdminAuditLog(actor_id=admin.id, action=action, detail=note))
    if action == "remove" and report.target_type == "post":
        post = await db.get(Post, report.target_id)
        if post:
            post.deleted_at = datetime.now(UTC)
    if action == "suspend" and report.target_type == "account":
        target = await db.get(User, report.target_id)
        if target:
            target.suspended_at = datetime.now(UTC)
    await db.commit()
    return {"status": report.status}


async def set_suspension(db: AsyncSession, admin: User, user_id: UUID, suspended: bool) -> dict:
    require_admin(admin)
    target = await load_user(db, user_id)
    target.suspended_at = datetime.now(UTC) if suspended else None
    from app.modules.campus.models import AdminAuditLog

    db.add(AdminAuditLog(actor_id=admin.id, action="suspend" if suspended else "restore", detail=str(user_id)))
    await db.commit()
    return {"suspended": suspended}


def media_dir() -> Path:
    path = Path(get_settings().media_root)
    path.mkdir(parents=True, exist_ok=True)
    return path


async def authorize_upload(db: AsyncSession, user: User, content_type: str, byte_size: int, purpose: str) -> dict:
    settings = get_settings()
    if content_type not in SIGNATURES:
        raise AppError(422, "unsupported_type", "Upload a JPEG, PNG, or WebP image.")
    if byte_size <= 0 or byte_size > settings.max_upload_bytes:
        raise AppError(422, "file_too_large", "That image is larger than the upload limit.")
    asset = MediaAsset(
        owner_id=user.id,
        purpose=purpose,
        content_type=content_type,
        storage_name=f"{secrets.token_hex(16)}.upload",
        byte_size=byte_size,
        status="pending",
    )
    db.add(asset)
    await db.commit()
    await db.refresh(asset)
    return {"id": str(asset.id), "upload_url": f"/api/v1/uploads/{asset.id}"}


async def store_upload(db: AsyncSession, user: User, asset_id: UUID, data: bytes) -> dict:
    asset = await db.get(MediaAsset, asset_id)
    if asset is None or asset.owner_id != user.id:
        raise AppError(404, "not_found", "That upload was not found.")
    checker = SIGNATURES.get(asset.content_type)
    if checker is None or not checker(data):
        raise AppError(422, "invalid_file", "The file content does not match the declared image type.")
    image = Image.open(BytesIO(data))
    image = image.convert("RGB")
    image.thumbnail((1600, 1600))
    filename = f"{asset.id.hex}.jpg"
    image.save(media_dir() / filename, format="JPEG", quality=85)
    asset.storage_name = filename
    asset.content_type = "image/jpeg"
    asset.byte_size = (media_dir() / filename).stat().st_size
    asset.status = "ready"
    await db.commit()
    url = f"{get_settings().media_base_url.rstrip('/')}/media/{filename}"
    return {"id": str(asset.id), "url": url, "status": "ready"}
