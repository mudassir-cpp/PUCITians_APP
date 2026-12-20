"""Create development accounts and campus records. Safe to run more than once."""

import asyncio
from datetime import UTC, datetime, timedelta
from pathlib import Path

from sqlalchemy import delete, select
from sqlalchemy.orm import selectinload

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.modules.campus.models import Community, CommunityMember, Event, Opportunity, Post
from app.modules.classroom.models import (
    ClassroomAnnouncement,
    ClassroomAssignment,
    ClassroomClass,
    ClassroomMaterial,
    ClassroomSession,
)
from app.modules.classroom.service import auto_enroll_student
from app.modules.users.models import StudentProfile, User, UserCredential, UserPrivacySettings
from scripts.import_web_marks import import_web_marks

DEMO_PASSWORD = "Password@123"
ACCOUNTS = [
    {
        "email": "student@pucit.edu.pk",
        "full_name": "Mudassir Ashraf",
        "role": "student",
        "department": "Software Engineering",
        "degree_program": "BSE",
        "semester": "5",
        "admission_batch": "2024",
        "roll_number": "BSEF24M015",
    },
    {
        "email": "ayesha.noor@pucit.edu.pk",
        "full_name": "Ayesha Noor",
        "role": "student",
        "department": "Computer Science",
        "degree_program": "BSCS",
        "semester": "5",
        "admission_batch": "2024",
        "roll_number": "BCSF24M010",
    },
    {
        "email": "admin@pucit.edu.pk",
        "full_name": "Campus Admin",
        "role": "university_admin",
        "department": "Administration",
        "degree_program": "Staff",
        "semester": "0",
        "admission_batch": "2010",
        "roll_number": None,
    },
    {
        "email": "fatima.khan@pucit.edu.pk",
        "full_name": "Fatima Khan",
        "role": "faculty",
        "department": "Software Engineering",
        "degree_program": "Faculty",
        "semester": "0",
        "admission_batch": "2012",
        "roll_number": None,
    },
]


CLASSROOM = [
    {
        "title": "Software Design and Architecture",
        "description": "BSE F24 morning, room 15.",
        "invite_code": "SDA24M",
        "teacher_name": "Dr. Natalia Chaudhary",
        "program": "SE",
        "batch": 24,
        "section": "M",
        "sessions": [(0, "10:15", "12:15", "Room 15"), (2, "10:15", "12:15", "Room 15")],
    },
    {
        "title": "Mobile Application Development",
        "description": "BSE F24 morning, room 15.",
        "invite_code": "MAD24M",
        "teacher_name": "Mr. Imran Munawar",
        "program": "SE",
        "batch": 24,
        "section": "M",
        "sessions": [(0, "08:15", "10:15", "Room 15"), (2, "08:15", "10:15", "Room 15")],
    },
    {
        "title": "Web Technologies",
        "description": "Combined regular and self-support lecture. Morning marks are on this class.",
        "invite_code": "WEB24M",
        "teacher_name": "Dr. Shuja ur Rehman Baig",
        "program": "SE",
        "batch": 24,
        "section": "M",
        "sessions": [(1, "08:15", "10:15", "Combined regular and self support"), (3, "08:15", "10:15", "Combined regular and self support")],
    },
    {
        "title": "Web Technologies",
        "description": "Afternoon Web Technologies marks.",
        "invite_code": "WEB24A",
        "teacher_name": "Dr. Shuja ur Rehman Baig",
        "program": "SE",
        "batch": 24,
        "section": "A",
        "sessions": [(1, "08:15", "10:15", "Combined regular and self support"), (3, "08:15", "10:15", "Combined regular and self support")],
    },
    {
        "title": "Calculus and Analytical Geometry",
        "description": "BSE F24 morning, room 15.",
        "invite_code": "CAL24M",
        "teacher_name": "Mr. Muhammad Zia Afzal",
        "program": "SE",
        "batch": 24,
        "section": "M",
        "sessions": [(0, "12:15", "13:45", "Room 15"), (2, "12:15", "13:45", "Room 15")],
    },
    {
        "title": "Information Security",
        "description": "BSE F24 morning.",
        "invite_code": "INS24M",
        "teacher_name": "Mr. Muhammad Shehryar Raza",
        "program": "SE",
        "batch": 24,
        "section": "M",
        "sessions": [(0, "14:15", "16:15", "Al Khwarizmi Hall"), (2, "14:15", "16:15", "Al Khwarizmi Hall")],
    },
    {
        "title": "Machine Learning",
        "description": "BSE F24 morning, room 15.",
        "invite_code": "ML24M",
        "teacher_name": "Dr. Madiha Khalid",
        "program": "SE",
        "batch": 24,
        "section": "M",
        "sessions": [(1, "10:15", "12:15", "Room 15"), (3, "10:15", "12:15", "Room 15")],
    },
    {
        "title": "Quran Translation-V",
        "description": "Merged online class.",
        "invite_code": "QUR24M",
        "teacher_name": "Mr. Khawar Riaz",
        "program": "SE",
        "batch": 24,
        "section": "M",
        "sessions": [(5, "00:00", "00:00", "Online")],
    },
    {
        "title": "Data Structures",
        "description": "CS morning section.",
        "invite_code": "DSC24M",
        "teacher_name": "Fatima Khan",
        "program": "CS",
        "batch": 24,
        "section": "M",
        "sessions": [],
    },
]


def marks_workbook() -> Path | None:
    candidates = [
        Path(__file__).resolve().parents[1] / "data" / "web-se24.xlsx",
        Path.home() / "Downloads" / "Web SE24(1).xlsx",
    ]
    for path in candidates:
        if path.is_file():
            return path
    return None


async def ensure_user(db, account: dict) -> User:
    result = await db.execute(select(User).options(selectinload(User.profile)).where(User.email == account["email"]))
    user = result.scalar_one_or_none()
    if user is None:
        user = User(
            email=account["email"],
            full_name=account["full_name"],
            role=account["role"],
            email_verified_at=datetime.now(UTC),
        )
        db.add(user)
        await db.flush()
        db.add(UserCredential(user_id=user.id, password_hash=hash_password(DEMO_PASSWORD)))
        db.add(
            StudentProfile(
                user_id=user.id,
                department=account["department"],
                degree_program=account["degree_program"],
                semester=account["semester"],
                admission_batch=account["admission_batch"],
                roll_number=account["roll_number"],
                bio="PUCIT student." if account["role"] == "student" else "Campus administration.",
                verification_status="verified",
            )
        )
        db.add(UserPrivacySettings(user_id=user.id))
        print(f"Created {account['email']}")
    else:
        user.email_verified_at = user.email_verified_at or datetime.now(UTC)
        user.role = account["role"]
        if user.profile is not None:
            user.profile.verification_status = "verified"
        print(f"Already present {account['email']}")
    return user


async def seed() -> None:
    async with SessionLocal() as db:
        users = [await ensure_user(db, account) for account in ACCOUNTS]
        await db.flush()
        student, classmate, admin, faculty = users

        community = (await db.execute(select(Community).where(Community.name == "Software Engineering"))).scalar_one_or_none()
        if community is None:
            community = Community(
                name="Software Engineering",
                description="Projects, notes, and questions for SE students.",
                category="Academic",
                visibility="public",
                rules="Be respectful. No spam.",
                created_by=student.id,
            )
            db.add(community)
            await db.flush()
            db.add(CommunityMember(community_id=community.id, user_id=student.id, role="owner"))
            db.add(CommunityMember(community_id=community.id, user_id=classmate.id, role="member"))

        societies = (await db.execute(select(Community).where(Community.name == "Programming Society"))).scalar_one_or_none()
        if societies is None:
            societies = Community(
                name="Programming Society",
                description="Contests, workshops, and practice sessions.",
                category="Societies",
                visibility="public",
                created_by=classmate.id,
            )
            db.add(societies)
            await db.flush()
            db.add(CommunityMember(community_id=societies.id, user_id=classmate.id, role="owner"))

        existing_post = (await db.execute(select(Post).where(Post.body == "Anyone revising Software Design tonight?"))).scalar_one_or_none()
        if existing_post is None:
            db.add(Post(author_id=classmate.id, body="Anyone revising Software Design tonight?", post_type="question", audience="campus"))
            db.add(
                Post(
                    author_id=admin.id,
                    body="Sports Week registration is open at the sports office.",
                    post_type="announcement",
                    audience="campus",
                )
            )
            db.add(
                Post(
                    author_id=student.id,
                    community_id=community.id,
                    body="Shared my lab checklist for the SE community.",
                    post_type="text",
                    audience="community",
                )
            )

        event = (await db.execute(select(Event).where(Event.title == "PUCIT Hackathon"))).scalar_one_or_none()
        if event is None:
            db.add(
                Event(
                    title="PUCIT Hackathon",
                    description="A weekend build challenge for PUCIT students.",
                    category="Hackathons",
                    venue="New campus auditorium",
                    starts_at=datetime.now(UTC) + timedelta(days=5),
                    organizer_id=admin.id,
                    featured=True,
                    instructions="Bring your student card.",
                )
            )
            db.add(
                Event(
                    title="Sports Week trials",
                    description="Department trials for cricket and football.",
                    category="Sports",
                    venue="Sports ground",
                    starts_at=datetime.now(UTC) + timedelta(days=2),
                    organizer_id=admin.id,
                )
            )

        opportunity = (await db.execute(select(Opportunity).where(Opportunity.title == "Summer software internship"))).scalar_one_or_none()
        if opportunity is None:
            db.add(
                Opportunity(
                    publisher_id=admin.id,
                    title="Summer software internship",
                    organization="Campus career office",
                    description="Internship listings collected for PUCIT students.",
                    eligibility="Third year and above.",
                    apply_url="https://pucit.edu.pk",
                    category="Internships",
                    deadline=datetime.now(UTC) + timedelta(days=20),
                )
            )

        stale = (await db.execute(select(ClassroomClass).where(ClassroomClass.invite_code == "DBS24B"))).scalar_one_or_none()
        if stale is not None:
            stale.is_archived = True

        for item in CLASSROOM:
            course = (await db.execute(select(ClassroomClass).where(ClassroomClass.invite_code == item["invite_code"]))).scalar_one_or_none()
            if course is None:
                course = ClassroomClass(
                    title=item["title"],
                    description=item["description"],
                    invite_code=item["invite_code"],
                    teacher_id=faculty.id,
                    teacher_name=item["teacher_name"],
                    program=item["program"],
                    batch=item["batch"],
                    section=item["section"],
                )
                db.add(course)
                await db.flush()
            else:
                course.title = item["title"]
                course.description = item["description"]
                course.teacher_name = item["teacher_name"]
                course.program = item["program"]
                course.batch = item["batch"]
                course.section = item["section"]
                course.is_archived = False
            await db.execute(delete(ClassroomSession).where(ClassroomSession.class_id == course.id))
            for weekday, starts_at, ends_at, room in item["sessions"]:
                db.add(
                    ClassroomSession(
                        class_id=course.id,
                        weekday=weekday,
                        starts_at=starts_at,
                        ends_at=ends_at,
                        room=room,
                        note="Saturday online" if weekday == 5 else None,
                    )
                )

        workbook = marks_workbook()
        if workbook is not None:
            await db.flush()
            await import_web_marks(db, workbook)

        await db.flush()
        for person in (student, classmate):
            await db.refresh(person, attribute_names=["profile"])
            await auto_enroll_student(db, person)

        await db.commit()


if __name__ == "__main__":
    asyncio.run(seed())
