import pytest

from tests.test_classroom import make_faculty
from tests.test_campus import register_and_login


@pytest.mark.asyncio
async def test_student_sees_only_own_marks(client):
    teacher = await make_faculty(client, "marks.teacher@pucit.edu.pk")
    created = await client.post(
        "/api/v1/classroom/classes",
        headers=teacher,
        json={"title": "Web Technologies", "program": "SE", "batch": 24, "section": "M"},
    )
    assert created.status_code == 201
    class_id = created.json()["id"]

    from uuid import UUID

    from app.core.database import SessionLocal
    from app.modules.classroom.models import ClassroomMarkColumn, ClassroomMarkEntry

    async with SessionLocal() as db:
        column = ClassroomMarkColumn(class_id=UUID(class_id), name="Lab 1", max_score=20, position=0)
        db.add(column)
        await db.flush()
        db.add(ClassroomMarkEntry(column_id=column.id, roll_number="BSEF24M015", student_name="Own Student", score=16))
        db.add(ClassroomMarkEntry(column_id=column.id, roll_number="BSEF24M001", student_name="Classmate", score=18))
        await db.commit()

    student = await register_and_login(client, "marks.student@pucit.edu.pk", "Own Student")
    await client.patch("/api/v1/profiles/me", headers=student, json={"roll_number": "BSEF24M015"})
    detail = await client.get(f"/api/v1/classroom/classes/{class_id}", headers=student)
    assert detail.status_code == 200
    marks = detail.json()["marks"]
    assert marks["scope"] == "own"
    assert len(marks["rows"]) == 1
    assert "roll_number" not in marks["rows"][0]
    assert "student_name" not in marks["rows"][0]
    assert list(marks["rows"][0]["scores"].values()) == [16.0]
    body = detail.text
    assert "Classmate" not in body
    assert "BSEF24M001" not in body

    faculty_view = await client.get(f"/api/v1/classroom/classes/{class_id}", headers=teacher)
    assert faculty_view.status_code == 200
    assert faculty_view.json()["marks"]["scope"] == "class"
    assert len(faculty_view.json()["marks"]["rows"]) == 2
