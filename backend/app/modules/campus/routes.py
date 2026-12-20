from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, File, Query, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.modules.campus import service
from app.modules.users.models import User

router = APIRouter(tags=["campus"])


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    bio: str | None = Field(default=None, max_length=280)
    skills: str | None = None
    interests: str | None = None
    avatar_url: str | None = None
    cover_url: str | None = None
    department: str | None = None
    degree_program: str | None = None
    semester: str | None = None
    admission_batch: str | None = None
    roll_number: str | None = None


class VerificationSubmit(BaseModel):
    department: str = Field(min_length=2, max_length=120)
    degree_program: str = Field(min_length=2, max_length=120)
    semester: str = Field(min_length=1, max_length=20)
    admission_batch: str = Field(min_length=2, max_length=20)
    roll_number: str | None = Field(default=None, max_length=32)


class PrivacyUpdate(BaseModel):
    profile_visibility: str | None = None
    message_permission: str | None = None
    follow_permission: str | None = None
    show_online_status: bool | None = None
    show_academic_info: bool | None = None
    show_roll_number: bool | None = None


class PostCreate(BaseModel):
    body: str = Field(default="", max_length=4000)
    post_type: str = "text"
    audience: str = "campus"
    community_id: UUID | None = None
    media_urls: list[str] = []
    link_url: str | None = None
    poll_question: str | None = None
    poll_options: list[str] = []
    allow_multiple: bool = False


class BodyUpdate(BaseModel):
    body: str = Field(min_length=1, max_length=4000)


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=2000)
    parent_id: UUID | None = None


class PollVoteRequest(BaseModel):
    option_ids: list[UUID]


class CommunityCreate(BaseModel):
    name: str = Field(min_length=3, max_length=120)
    description: str = Field(min_length=3, max_length=2000)
    category: str
    visibility: str = "public"
    requires_approval: bool = False
    rules: str | None = None
    cover_url: str | None = None
    icon_url: str | None = None


class EventCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    description: str = Field(min_length=3, max_length=4000)
    category: str
    venue: str = Field(min_length=2, max_length=160)
    starts_at: datetime
    ends_at: datetime | None = None
    location_url: str | None = None
    registration_url: str | None = None
    instructions: str | None = None
    cover_url: str | None = None


class EventUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    category: str | None = None
    venue: str | None = None
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    location_url: str | None = None
    registration_url: str | None = None
    instructions: str | None = None


class RsvpRequest(BaseModel):
    status: str


class ConversationCreate(BaseModel):
    user_id: UUID | None = None
    title: str | None = None
    member_ids: list[UUID] = []


class MessageCreate(BaseModel):
    body: str = Field(min_length=1, max_length=4000)
    reply_to_id: UUID | None = None


class UploadAuthorize(BaseModel):
    content_type: str
    byte_size: int
    purpose: str = "post"


class LostFoundCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    kind: str
    description: str = Field(min_length=3, max_length=2000)
    location: str = Field(min_length=2, max_length=160)
    happened_on: str | None = None
    contact_method: str = "in_app"
    image_url: str | None = None


class MarketplaceCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    description: str = Field(min_length=3, max_length=2000)
    price_pkr: int = Field(ge=0)
    category: str
    condition: str
    image_url: str | None = None


class OpportunityCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    organization: str
    description: str
    eligibility: str
    apply_url: str
    category: str
    deadline: datetime | None = None


class ReportCreate(BaseModel):
    target_type: str
    target_id: UUID
    reason: str
    details: str | None = None


class ResolveReport(BaseModel):
    action: str
    note: str | None = None


class SaveItemRequest(BaseModel):
    item_type: str
    item_id: UUID


@router.get("/profiles/me")
async def my_profile(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.profile_payload(db, user, user)


@router.patch("/profiles/me")
async def patch_profile(payload: ProfileUpdate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.update_profile(db, user, payload.model_dump(exclude_unset=True))


@router.get("/profiles/{user_id}")
async def get_profile(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    target = await service.load_user(db, user_id)
    return await service.profile_payload(db, user, target)


@router.post("/verification")
async def submit_verification(payload: VerificationSubmit, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.submit_verification(db, user, payload.model_dump())


@router.get("/privacy")
async def privacy(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.get_privacy(db, user)


@router.patch("/privacy")
async def patch_privacy(payload: PrivacyUpdate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.update_privacy(db, user, payload.model_dump(exclude_unset=True))


@router.get("/users/search")
async def users_search(
    q: str = "",
    department: str | None = None,
    program: str | None = None,
    batch: str | None = None,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.search_users(db, user, q, department, program, batch)


@router.post("/users/{user_id}/follow")
async def follow(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_follow(db, user, user_id, True)


@router.delete("/users/{user_id}/follow")
async def unfollow(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_follow(db, user, user_id, False)


@router.post("/users/{user_id}/block")
async def block(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_block(db, user, user_id, True)


@router.delete("/users/{user_id}/block")
async def unblock(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_block(db, user, user_id, False)


@router.get("/feed")
async def feed(
    filter: str = Query(default="for_you"),
    cursor: str | None = None,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.feed(db, user, filter, cursor)


@router.post("/posts", status_code=201)
async def create_post(payload: PostCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_post(db, user, payload.model_dump())


@router.get("/posts/{post_id}")
async def get_post(post_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    post = await service.get_post(db, user, post_id)
    return await service.post_payload(db, user, post)


@router.patch("/posts/{post_id}")
async def patch_post(post_id: UUID, payload: BodyUpdate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.update_post(db, user, post_id, payload.body)


@router.delete("/posts/{post_id}")
async def remove_post(post_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await service.delete_post(db, user, post_id)
    return {"deleted": True}


@router.post("/posts/{post_id}/reactions")
async def like_post(post_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_reaction(db, user, post_id, True)


@router.delete("/posts/{post_id}/reactions")
async def unlike_post(post_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_reaction(db, user, post_id, False)


@router.post("/posts/{post_id}/save")
async def save_post(post_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_saved(db, user, post_id, True)


@router.delete("/posts/{post_id}/save")
async def unsave_post(post_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_saved(db, user, post_id, False)


@router.post("/posts/{post_id}/hide")
async def hide_post(post_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.hide_post(db, user, post_id)


@router.post("/posts/{post_id}/report")
async def report_post(post_id: UUID, payload: ReportCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    data = payload.model_dump()
    data["target_type"] = "post"
    data["target_id"] = post_id
    return await service.create_report(db, user, data)


@router.get("/posts/{post_id}/comments")
async def comments(post_id: UUID, cursor: str | None = None, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_comments(db, user, post_id, cursor)


@router.post("/posts/{post_id}/comments", status_code=201)
async def create_comment(post_id: UUID, payload: CommentCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.add_comment(db, user, post_id, payload.body, payload.parent_id)


@router.patch("/comments/{comment_id}")
async def patch_comment(comment_id: UUID, payload: BodyUpdate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.edit_comment(db, user, comment_id, payload.body)


@router.delete("/comments/{comment_id}")
async def remove_comment(comment_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await service.delete_comment(db, user, comment_id)
    return {"deleted": True}


@router.post("/comments/{comment_id}/replies", status_code=201)
async def reply_comment(comment_id: UUID, payload: BodyUpdate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    from app.modules.campus.models import Comment

    comment = await db.get(Comment, comment_id)
    if comment is None:
        from app.core.errors import AppError

        raise AppError(404, "not_found", "That comment was not found.")
    return await service.add_comment(db, user, comment.post_id, payload.body, comment_id)


@router.post("/comments/{comment_id}/reactions")
async def like_comment(comment_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.like_comment(db, user, comment_id, True)


@router.post("/posts/{post_id}/poll-votes")
async def vote(post_id: UUID, payload: PollVoteRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.vote_poll(db, user, post_id, payload.option_ids)


@router.get("/communities")
async def communities(
    section: str | None = None,
    q: str | None = None,
    category: str | None = None,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.list_communities(db, user, section, q, category)


@router.post("/communities", status_code=201)
async def create_community(payload: CommunityCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_community(db, user, payload.model_dump())


@router.get("/communities/{community_id}")
async def community(community_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    item = await service.get_community(db, community_id)
    return await service.community_payload(db, user, item)


@router.get("/communities/{community_id}/posts")
async def community_posts(community_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.community_posts(db, user, community_id)


@router.get("/communities/{community_id}/members")
async def community_members(community_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.community_members(db, user, community_id)


@router.post("/communities/{community_id}/join")
async def join_community(community_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.join_community(db, user, community_id)


@router.delete("/communities/{community_id}/leave")
async def leave_community(community_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.leave_community(db, user, community_id)


@router.post("/communities/{community_id}/requests")
async def request_join(community_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.join_community(db, user, community_id)


@router.get("/events")
async def events(
    category: str | None = None,
    mine: bool = False,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.list_events(db, user, category, mine)


@router.post("/events", status_code=201)
async def create_event(payload: EventCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_event(db, user, payload.model_dump())


@router.get("/events/{event_id}")
async def event(event_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    from app.modules.campus.models import Event
    from app.core.errors import AppError

    item = await db.get(Event, event_id)
    if item is None:
        raise AppError(404, "not_found", "That event was not found.")
    return await service.event_payload(db, user, item)


@router.patch("/events/{event_id}")
async def patch_event(event_id: UUID, payload: EventUpdate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.update_event(db, user, event_id, payload.model_dump(exclude_unset=True))


@router.delete("/events/{event_id}")
async def delete_event(event_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.cancel_event(db, user, event_id)


@router.post("/events/{event_id}/rsvp")
async def rsvp(event_id: UUID, payload: RsvpRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if payload.status not in {"going", "interested", "not_going"}:
        from app.core.errors import AppError

        raise AppError(422, "validation_error", "Choose going, interested, or not going.")
    return await service.rsvp_event(db, user, event_id, payload.status)


@router.delete("/events/{event_id}/rsvp")
async def clear_rsvp(event_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.rsvp_event(db, user, event_id, None)


@router.get("/conversations")
async def conversations(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_conversations(db, user)


@router.post("/conversations", status_code=201)
async def create_conversation(payload: ConversationCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if payload.user_id:
        return await service.open_direct(db, user, payload.user_id)
    if not payload.title:
        from app.core.errors import AppError

        raise AppError(422, "validation_error", "Name the group conversation.")
    return await service.create_group(db, user, payload.title, payload.member_ids)


@router.get("/conversations/{conversation_id}")
async def conversation(conversation_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    from app.modules.campus.models import Conversation

    await service._require_member(db, user, conversation_id)
    item = await db.get(Conversation, conversation_id)
    return await service.conversation_payload(db, user, item)


@router.get("/conversations/{conversation_id}/messages")
async def messages(conversation_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_messages(db, user, conversation_id)


@router.post("/conversations/{conversation_id}/messages", status_code=201)
async def send_message(
    conversation_id: UUID,
    payload: MessageCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    message = await service.send_message(db, user, conversation_id, payload.body, payload.reply_to_id)
    from app.websocket.chat import publish_message

    await publish_message(conversation_id, message)
    return message


@router.delete("/messages/{message_id}")
async def remove_message(message_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await service.delete_message(db, user, message_id)
    return {"deleted": True}


@router.post("/messages/{message_id}/reactions")
async def react_message(message_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.react_message(db, user, message_id)


@router.get("/notifications")
async def notifications(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_notifications(db, user)


@router.post("/notifications/{notification_id}/read")
async def read_notification(notification_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.mark_notification(db, user, notification_id)


@router.post("/notifications/read-all")
async def read_all(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.mark_notification(db, user, None)


@router.get("/search")
async def search(q: str = "", user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.global_search(db, user, q)


@router.get("/saved")
async def saved(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_saved(db, user)


@router.post("/saved")
async def save_other(payload: SaveItemRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.save_item(db, user, payload.item_type, payload.item_id, True)


@router.delete("/saved")
async def unsave_other(payload: SaveItemRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.save_item(db, user, payload.item_type, payload.item_id, False)


@router.get("/lost-found")
async def lost_found(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_lost_found(db)


@router.post("/lost-found", status_code=201)
async def create_lost_found(payload: LostFoundCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_lost_found(db, user, payload.model_dump())


@router.get("/marketplace")
async def marketplace(category: str | None = None, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_marketplace(db, category)


@router.post("/marketplace", status_code=201)
async def create_listing(payload: MarketplaceCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_marketplace(db, user, payload.model_dump())


@router.get("/opportunities")
async def opportunities(category: str | None = None, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_opportunities(db, category)


@router.post("/opportunities", status_code=201)
async def create_opportunity(payload: OpportunityCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_opportunity(db, user, payload.model_dump())


@router.post("/reports", status_code=201)
async def create_report(payload: ReportCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_report(db, user, payload.model_dump())


@router.get("/admin/reports")
async def admin_reports(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_reports(db, user)


@router.post("/admin/reports/{report_id}/resolve")
async def resolve_report(report_id: UUID, payload: ResolveReport, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.resolve_report(db, user, report_id, payload.action, payload.note)


@router.post("/admin/users/{user_id}/suspend")
async def suspend(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_suspension(db, user, user_id, True)


@router.post("/admin/users/{user_id}/restore")
async def restore(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.set_suspension(db, user, user_id, False)


@router.post("/admin/verifications/{user_id}/approve")
async def approve_verification(user_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.review_verification(db, user, user_id, True)


@router.post("/uploads/authorize")
async def authorize_upload(payload: UploadAuthorize, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.authorize_upload(db, user, payload.content_type, payload.byte_size, payload.purpose)


@router.post("/uploads/{asset_id}")
async def upload_file(
    asset_id: UUID,
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    data = await file.read()
    return await service.store_upload(db, user, asset_id, data)


@router.delete("/uploads/{media_id}")
async def delete_upload(media_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    from app.modules.campus.models import MediaAsset
    from app.core.errors import AppError

    asset = await db.get(MediaAsset, media_id)
    if asset is None or asset.owner_id != user.id:
        raise AppError(404, "not_found", "That upload was not found.")
    asset.status = "deleted"
    await db.commit()
    return {"deleted": True}
