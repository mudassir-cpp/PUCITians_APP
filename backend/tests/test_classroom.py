import pytest

from tests.test_campus import register_and_login


async def make_faculty(client, email: str = "teacher@pucit.edu.pk"):
    headers = await register_and_login(client, email, "Class Teacher")
    from sqlalchemy import select

    from app.core.database import SessionLocal
    from app.modules.users.models import User

    async with SessionLocal() as db:
        user = (await db.execute(select(User).where(User.email == email))).scalar_one()
        user.role = "faculty"
        await db.commit()
    return headers


@pytest.mark.asyncio
async def test_roll_number_auto_joins_matching_classes(client):
    teacher = await make_faculty(client)
    created = await client.post(
        "/api/v1/classroom/classes",
        headers=teacher,
        json={"title": "Software Design", "program": "SE", "batch": 24, "section": "M", "description": "Design notes"},
    )
    assert created.status_code == 201
    other = await client.post(
        "/api/v1/classroom/classes",
        headers=teacher,
        json={"title": "Data Structures", "program": "CS", "batch": 24, "section": "M"},
    )
    assert other.status_code == 201
    both = await client.post(
        "/api/v1/classroom/classes",
        headers=teacher,
        json={"title": "Database Systems", "program": "SE", "batch": 24, "section": "B"},
    )
    assert both.status_code == 201

    student = await register_and_login(client, "mudassir@pucit.edu.pk", "Mudassir Ashraf")
    updated = await client.patch(
        "/api/v1/profiles/me",
        headers=student,
        json={"roll_number": "BSEF24M015"},
    )
    assert updated.status_code == 200

    listed = await client.get("/api/v1/classroom/classes", headers=student)
    assert listed.status_code == 200
    titles = {item["title"] for item in listed.json()["items"]}
    assert titles == {"Software Design", "Database Systems"}
    assert listed.json()["cohort_label"] == "BSE F24 Morning"
    assert "roll_number" not in listed.json()["items"][0]

    classmate = await register_and_login(client, "ayesha@pucit.edu.pk", "Ayesha Noor")
    await client.patch("/api/v1/profiles/me", headers=classmate, json={"roll_number": "BCSF24M010"})
    classmate_list = await client.get("/api/v1/classroom/classes", headers=classmate)
    assert {item["title"] for item in classmate_list.json()["items"]} == {"Data Structures"}

    class_id = created.json()["id"]
    detail = await client.get(f"/api/v1/classroom/classes/{class_id}", headers=student)
    assert detail.status_code == 200
    people = detail.json()["people"]
    assert any(person["full_name"] == "Mudassir Ashraf" for person in people)
    assert all("roll_number" not in person for person in people)

    blocked = await client.get(f"/api/v1/classroom/classes/{class_id}", headers=classmate)
    assert blocked.status_code == 403


@pytest.mark.asyncio
async def test_join_class_with_code_and_submit_work(client):
    teacher = await make_faculty(client, "fatima@pucit.edu.pk")
    created = await client.post(
        "/api/v1/classroom/classes",
        headers=teacher,
        json={"title": "Mobile Apps", "program": "SE", "batch": 24, "section": "A"},
    )
    assert created.status_code == 201
    code = created.json()["invite_code"]
    class_id = created.json()["id"]

    student = await register_and_login(client, "joiner@pucit.edu.pk", "Join Student")
    joined = await client.post("/api/v1/classroom/join", headers=student, json={"code": code.lower()})
    assert joined.status_code == 200
    assert joined.json()["title"] == "Mobile Apps"

    announcement = await client.post(
        f"/api/v1/classroom/classes/{class_id}/announcements",
        headers=teacher,
        json={"body": "Lab starts at 9."},
    )
    assert announcement.status_code == 201
    denied = await client.post(
        f"/api/v1/classroom/classes/{class_id}/announcements",
        headers=student,
        json={"body": "Students cannot post this."},
    )
    assert denied.status_code == 403

    assignment = await client.post(
        f"/api/v1/classroom/classes/{class_id}/assignments",
        headers=teacher,
        json={"title": "Screen sketch", "details": "Submit the first screen."},
    )
    assert assignment.status_code == 201
    submitted = await client.post(
        f"/api/v1/classroom/assignments/{assignment.json()['id']}/submissions",
        headers=student,
        json={"body": "Sketch is ready."},
    )
    assert submitted.status_code == 200

    detail = await client.get(f"/api/v1/classroom/classes/{class_id}", headers=student)
    assert detail.json()["announcements"][0]["body"] == "Lab starts at 9."
    assert detail.json()["assignments"][0]["my_submission"] == "Sketch is ready."
