import secrets
from datetime import datetime
from uuid import UUID

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.core.permissions import ADMIN_ROLES
from app.modules.campus.notify import notify
from app.modules.classroom.models import (
    ClassroomAnnouncement,
    ClassroomAssignment,
    ClassroomClass,
    ClassroomEnrollment,
    ClassroomMarkColumn,
    ClassroomMarkEntry,
    ClassroomMaterial,
    ClassroomSession,
    ClassroomSubmission,
)
from app.modules.classroom.roll import BATCHES, PROGRAMS, SECTIONS, cohort_label, parse_roll, rolls_match
from app.modules.users.models import StudentProfile, User

TEACHER_ROLES = {"faculty", "university_admin", "platform_admin"}


def can_create_class(user: User) -> bool:
    return user.role in TEACHER_ROLES


def class_matches_roll(course: ClassroomClass, parsed: dict) -> bool:
    return (
        course.program == parsed["program"]
        and course.batch == parsed["batch"]
        and (course.section == parsed["section"] or course.section == "B")
    )


async def auto_enroll_student(db: AsyncSession, user: User) -> int:
    if user.role != "student":
        return 0
    profile = await db.get(StudentProfile, user.id)
    parsed = parse_roll(profile.roll_number if profile else None)
    courses = []
    if parsed is not None:
        courses = (
            await db.execute(
                select(ClassroomClass).where(
                    ClassroomClass.is_archived.is_(False),
                    ClassroomClass.program == parsed["program"],
                    ClassroomClass.batch == parsed["batch"],
                    or_(ClassroomClass.section == parsed["section"], ClassroomClass.section == "B"),
                )
            )
        ).scalars().all()
    existing = set(
        (
            await db.execute(select(ClassroomEnrollment.class_id).where(ClassroomEnrollment.student_id == user.id))
        ).scalars().all()
    )
    added = 0
    for course in courses:
        if course.id in existing:
            continue
        db.add(ClassroomEnrollment(class_id=course.id, student_id=user.id, source="roll"))
        existing.add(course.id)
        added += 1

    marked = (
        await db.execute(select(ClassroomMarkEntry.roll_number, ClassroomMarkColumn.class_id).join(ClassroomMarkColumn, ClassroomMarkColumn.id == ClassroomMarkEntry.column_id))
    ).all()
    class_ids = {class_id for roll, class_id in marked if rolls_match(roll, profile.roll_number if profile else None)}
    for class_id in class_ids:
        if class_id in existing:
            continue
        course = await db.get(ClassroomClass, class_id)
        if course is None or course.is_archived:
            continue
        db.add(ClassroomEnrollment(class_id=class_id, student_id=user.id, source="marks"))
        existing.add(class_id)
        added += 1
    return added


async def enroll_matching_students(db: AsyncSession, course: ClassroomClass) -> None:
    rows = (
        await db.execute(
            select(User, StudentProfile)
            .join(StudentProfile, StudentProfile.user_id == User.id)
            .where(User.role == "student", User.deleted_at.is_(None), StudentProfile.roll_number.is_not(None))
        )
    ).all()
    for student, profile in rows:
        parsed = parse_roll(profile.roll_number)
        if parsed is None or not class_matches_roll(course, parsed):
            continue
        db.add(ClassroomEnrollment(class_id=course.id, student_id=student.id, source="roll"))


async def _enrollment(db: AsyncSession, class_id: UUID, user_id: UUID) -> ClassroomEnrollment | None:
    return (
        await db.execute(
            select(ClassroomEnrollment).where(
                ClassroomEnrollment.class_id == class_id,
                ClassroomEnrollment.student_id == user_id,
            )
        )
    ).scalar_one_or_none()


async def load_class(db: AsyncSession, class_id: UUID) -> ClassroomClass:
    course = await db.get(ClassroomClass, class_id)
    if course is None or course.is_archived:
        raise AppError(404, "not_found", "That class was not found.")
    return course


def can_manage(user: User, course: ClassroomClass) -> bool:
    return user.role in ADMIN_ROLES or course.teacher_id == user.id


async def _student_count(db: AsyncSession, class_id: UUID) -> int:
    count = await db.scalar(select(func.count()).select_from(ClassroomEnrollment).where(ClassroomEnrollment.class_id == class_id))
    marked = await db.scalar(
        select(func.count(func.distinct(ClassroomMarkEntry.roll_number)))
        .select_from(ClassroomMarkEntry)
        .join(ClassroomMarkColumn, ClassroomMarkColumn.id == ClassroomMarkEntry.column_id)
        .where(ClassroomMarkColumn.class_id == class_id)
    )
    return max(count or 0, marked or 0)


def class_summary(course: ClassroomClass, student_count: int, manage: bool) -> dict:
    return {
        "id": str(course.id),
        "title": course.title,
        "description": course.description,
        "invite_code": course.invite_code,
        "teacher_name": course.teacher_name,
        "program": course.program,
        "batch": course.batch,
        "section": course.section,
        "cohort_label": cohort_label(course.program, course.batch, course.section),
        "student_count": student_count,
        "can_manage": manage,
    }


def _score(value) -> float | None:
    if value is None:
        return None
    return float(value)


async def schedule_for(db: AsyncSession, class_ids: list[UUID]) -> list[dict]:
    if not class_ids:
        return []
    rows = (
        await db.execute(
            select(ClassroomSession, ClassroomClass)
            .join(ClassroomClass, ClassroomClass.id == ClassroomSession.class_id)
            .where(ClassroomSession.class_id.in_(class_ids))
            .order_by(ClassroomSession.weekday, ClassroomSession.starts_at)
        )
    ).all()
    return [
        {
            "class_id": str(course.id),
            "title": course.title,
            "teacher_name": course.teacher_name,
            "weekday": session.weekday,
            "starts_at": session.starts_at,
            "ends_at": session.ends_at,
            "room": session.room,
            "note": session.note,
        }
        for session, course in rows
    ]


async def marks_for(db: AsyncSession, user: User, course: ClassroomClass, manage: bool) -> dict:
    columns = (
        await db.execute(
            select(ClassroomMarkColumn).where(ClassroomMarkColumn.class_id == course.id).order_by(ClassroomMarkColumn.position)
        )
    ).scalars().all()
    if not columns:
        return {"scope": "class" if manage else "own", "columns": [], "rows": []}

    entries = (
        await db.execute(select(ClassroomMarkEntry).where(ClassroomMarkEntry.column_id.in_([column.id for column in columns])))
    ).scalars().all()
    by_roll: dict[str, dict] = {}
    for entry in entries:
        row = by_roll.setdefault(entry.roll_number, {"roll_number": entry.roll_number, "student_name": entry.student_name, "scores": {}})
        row["scores"][str(entry.column_id)] = _score(entry.score)

    column_payload = [{"id": str(column.id), "name": column.name, "max_score": float(column.max_score)} for column in columns]
    if manage:
        rows = sorted(by_roll.values(), key=lambda item: item["roll_number"])
        return {"scope": "class", "columns": column_payload, "rows": rows}

    profile = await db.get(StudentProfile, user.id)
    own_roll = profile.roll_number if profile else None
    own = next((row for roll, row in by_roll.items() if rolls_match(roll, own_roll)), None)
    if own is None:
        return {"scope": "own", "columns": column_payload, "rows": []}
    return {
        "scope": "own",
        "columns": column_payload,
        "rows": [{"scores": own["scores"]}],
    }


async def list_classes(db: AsyncSession, user: User) -> dict:
    await auto_enroll_student(db, user)
    await db.commit()

    profile = await db.get(StudentProfile, user.id)
    parsed = parse_roll(profile.roll_number if profile else None)

    if user.role in ADMIN_ROLES:
        stmt = select(ClassroomClass).where(ClassroomClass.is_archived.is_(False))
    elif user.role == "faculty":
        taught = select(ClassroomClass.id).where(ClassroomClass.teacher_id == user.id, ClassroomClass.is_archived.is_(False))
        enrolled = select(ClassroomEnrollment.class_id).where(ClassroomEnrollment.student_id == user.id)
        stmt = select(ClassroomClass).where(
            ClassroomClass.is_archived.is_(False),
            or_(ClassroomClass.id.in_(taught), ClassroomClass.id.in_(enrolled)),
        )
    else:
        enrolled = select(ClassroomEnrollment.class_id).where(ClassroomEnrollment.student_id == user.id)
        stmt = select(ClassroomClass).where(ClassroomClass.id.in_(enrolled), ClassroomClass.is_archived.is_(False))

    courses = (await db.execute(stmt.order_by(ClassroomClass.title))).scalars().all()
    items = []
    for course in courses:
        items.append(class_summary(course, await _student_count(db, course.id), can_manage(user, course)))
    return {
        "items": items,
        "schedule": await schedule_for(db, [course.id for course in courses]),
        "cohort_label": parsed["label"] if parsed else None,
        "roll_ready": parsed is not None,
        "can_create": can_create_class(user),
    }


async def _unique_code(db: AsyncSession) -> str:
    for _ in range(8):
        code = secrets.token_hex(4).upper()
        found = await db.scalar(select(ClassroomClass.id).where(ClassroomClass.invite_code == code))
        if found is None:
            return code
    raise AppError(500, "code_failed", "Could not create a class code.")


async def create_class(db: AsyncSession, user: User, payload: dict) -> dict:
    if not can_create_class(user):
        raise AppError(403, "forbidden", "Only faculty can create a class.")
    program = str(payload["program"]).strip().upper()
    section = str(payload["section"]).strip().upper()
    batch = int(payload["batch"])
    if program not in PROGRAMS or section not in SECTIONS or batch not in BATCHES:
        raise AppError(422, "validation_error", "Use a program, batch, and section from the campus roll format.")
    course = ClassroomClass(
        title=payload["title"].strip(),
        description=(payload.get("description") or "").strip() or None,
        invite_code=await _unique_code(db),
        teacher_id=user.id,
        teacher_name=user.full_name,
        program=program,
        batch=batch,
        section=section,
    )
    db.add(course)
    await db.flush()
    await enroll_matching_students(db, course)
    await db.commit()
    await db.refresh(course)
    return class_summary(course, await _student_count(db, course.id), True)


async def join_class(db: AsyncSession, user: User, code: str) -> dict:
    invite = code.strip().upper()
    if not invite:
        raise AppError(422, "validation_error", "Enter a class code.")
    course = (
        await db.execute(
            select(ClassroomClass).where(ClassroomClass.invite_code == invite, ClassroomClass.is_archived.is_(False))
        )
    ).scalar_one_or_none()
    if course is None:
        raise AppError(404, "not_found", "No class uses that code.")
    if course.teacher_id == user.id:
        return class_summary(course, await _student_count(db, course.id), True)
    existing = await _enrollment(db, course.id, user.id)
    if existing is None:
        db.add(ClassroomEnrollment(class_id=course.id, student_id=user.id, source="code"))
        await db.commit()
    return class_summary(course, await _student_count(db, course.id), can_manage(user, course))


async def class_detail(db: AsyncSession, user: User, class_id: UUID) -> dict:
    await auto_enroll_student(db, user)
    await db.commit()
    course = await load_class(db, class_id)
    manage = can_manage(user, course)
    if not manage and await _enrollment(db, course.id, user.id) is None:
        raise AppError(403, "forbidden", "You are not in this class.")

    announcements = (
        await db.execute(
            select(ClassroomAnnouncement, User)
            .join(User, User.id == ClassroomAnnouncement.author_id)
            .where(ClassroomAnnouncement.class_id == course.id)
            .order_by(ClassroomAnnouncement.created_at.desc())
        )
    ).all()
    assignments = (
        await db.execute(
            select(ClassroomAssignment).where(ClassroomAssignment.class_id == course.id).order_by(ClassroomAssignment.due_at, ClassroomAssignment.created_at)
        )
    ).scalars().all()
    materials = (
        await db.execute(
            select(ClassroomMaterial).where(ClassroomMaterial.class_id == course.id).order_by(ClassroomMaterial.created_at.desc())
        )
    ).scalars().all()

    assignment_items = []
    for assignment in assignments:
        mine = (
            await db.execute(
                select(ClassroomSubmission).where(
                    ClassroomSubmission.assignment_id == assignment.id,
                    ClassroomSubmission.student_id == user.id,
                )
            )
        ).scalar_one_or_none()
        submitted = await db.scalar(
            select(func.count()).select_from(ClassroomSubmission).where(ClassroomSubmission.assignment_id == assignment.id)
        )
        assignment_items.append(
            {
                "id": str(assignment.id),
                "title": assignment.title,
                "details": assignment.details,
                "due_at": assignment.due_at.isoformat() if assignment.due_at else None,
                "submission_count": submitted or 0,
                "my_submission": mine.body if mine else None,
            }
        )

    enrollments = (
        await db.execute(select(ClassroomEnrollment).where(ClassroomEnrollment.class_id == course.id))
    ).scalars().all()
    student_ids = [row.student_id for row in enrollments]
    students = []
    if student_ids:
        people = (
            await db.execute(
                select(User, StudentProfile)
                .join(StudentProfile, StudentProfile.user_id == User.id, isouter=True)
                .where(User.id.in_(student_ids))
                .order_by(User.full_name)
            )
        ).all()
        for person, profile in people:
            students.append(
                {
                    "id": str(person.id),
                    "full_name": person.full_name,
                    "avatar_url": profile.avatar_url if profile else None,
                    "role": "student",
                }
            )

    teacher = await db.get(User, course.teacher_id)
    teacher_profile = await db.get(StudentProfile, course.teacher_id)
    payload = class_summary(course, len(students), manage)
    payload.update(
        {
            "announcements": [
                {
                    "id": str(item.id),
                    "body": item.body,
                    "author_name": author.full_name,
                    "created_at": item.created_at.isoformat(),
                }
                for item, author in announcements
            ],
            "assignments": assignment_items,
            "materials": [
                {"id": str(item.id), "title": item.title, "details": item.details, "created_at": item.created_at.isoformat()}
                for item in materials
            ],
            "people": [
                {
                    "id": str(course.teacher_id),
                    "full_name": teacher.full_name if teacher else course.teacher_name,
                    "avatar_url": teacher_profile.avatar_url if teacher_profile else None,
                    "role": "teacher",
                },
                *students,
            ],
            "schedule": await schedule_for(db, [course.id]),
            "marks": await marks_for(db, user, course, manage),
        }
    )
    return payload


async def post_announcement(db: AsyncSession, user: User, class_id: UUID, body: str) -> dict:
    course = await load_class(db, class_id)
    if not can_manage(user, course):
        raise AppError(403, "forbidden", "Only the class teacher can post to the stream.")
    text = body.strip()
    if not text:
        raise AppError(422, "validation_error", "Write an announcement.")
    item = ClassroomAnnouncement(class_id=course.id, author_id=user.id, body=text)
    db.add(item)
    await db.flush()
    students = (
        await db.execute(select(ClassroomEnrollment.student_id).where(ClassroomEnrollment.class_id == course.id))
    ).scalars().all()
    for student_id in students:
        await notify(db, student_id, "classroom", course.title, text, "classroom", course.id)
    await db.commit()
    await db.refresh(item)
    return {
        "id": str(item.id),
        "body": item.body,
        "author_name": user.full_name,
        "created_at": item.created_at.isoformat(),
    }


async def post_assignment(db: AsyncSession, user: User, class_id: UUID, payload: dict) -> dict:
    course = await load_class(db, class_id)
    if not can_manage(user, course):
        raise AppError(403, "forbidden", "Only the class teacher can add classwork.")
    due_at = payload.get("due_at")
    if isinstance(due_at, str) and due_at:
        due_at = datetime.fromisoformat(due_at.replace("Z", "+00:00"))
    elif not due_at:
        due_at = None
    assignment = ClassroomAssignment(
        class_id=course.id,
        author_id=user.id,
        title=payload["title"].strip(),
        details=payload["details"].strip(),
        due_at=due_at,
    )
    db.add(assignment)
    await db.commit()
    await db.refresh(assignment)
    return {
        "id": str(assignment.id),
        "title": assignment.title,
        "details": assignment.details,
        "due_at": assignment.due_at.isoformat() if assignment.due_at else None,
        "submission_count": 0,
        "my_submission": None,
    }


async def post_material(db: AsyncSession, user: User, class_id: UUID, payload: dict) -> dict:
    course = await load_class(db, class_id)
    if not can_manage(user, course):
        raise AppError(403, "forbidden", "Only the class teacher can add material.")
    material = ClassroomMaterial(
        class_id=course.id,
        author_id=user.id,
        title=payload["title"].strip(),
        details=payload["details"].strip(),
    )
    db.add(material)
    await db.commit()
    await db.refresh(material)
    return {
        "id": str(material.id),
        "title": material.title,
        "details": material.details,
        "created_at": material.created_at.isoformat(),
    }


async def submit_assignment(db: AsyncSession, user: User, assignment_id: UUID, body: str) -> dict:
    assignment = await db.get(ClassroomAssignment, assignment_id)
    if assignment is None:
        raise AppError(404, "not_found", "That assignment was not found.")
    course = await load_class(db, assignment.class_id)
    if await _enrollment(db, course.id, user.id) is None:
        raise AppError(403, "forbidden", "Join the class before submitting.")
    text = body.strip()
    if not text:
        raise AppError(422, "validation_error", "Write your submission.")
    existing = (
        await db.execute(
            select(ClassroomSubmission).where(
                ClassroomSubmission.assignment_id == assignment.id,
                ClassroomSubmission.student_id == user.id,
            )
        )
    ).scalar_one_or_none()
    if existing is None:
        existing = ClassroomSubmission(assignment_id=assignment.id, student_id=user.id, body=text)
        db.add(existing)
    else:
        existing.body = text
    await db.commit()
    return {"assignment_id": str(assignment.id), "body": text, "submitted": True}
