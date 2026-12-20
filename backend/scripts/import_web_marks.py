"""Import Web Technologies marks. The workbook stays out of git."""

import re
from pathlib import Path

from openpyxl import load_workbook
from sqlalchemy import select

from app.modules.classroom.models import ClassroomClass, ClassroomMarkColumn, ClassroomMarkEntry
from app.modules.classroom.roll import normalize_roll

HEADER_MAX = re.compile(r"^(.*?)[\s(]*\(?\s*(\d+(?:\.\d+)?)\s*\)?\s*$")
SHEETS = {"Morning": "WEB24M", "Afternoon": "WEB24A"}


def _header(value: object) -> tuple[str, float] | None:
    if value is None:
        return None
    text = str(value).strip()
    if text.lower() in {"roll no.", "rollno", "name"}:
        return None
    match = HEADER_MAX.match(text)
    if match is None:
        return text, 0
    name = re.sub(r"\s+", " ", match.group(1)).strip(" -")
    return name, float(match.group(2))


def _score(value: object) -> float | None:
    if value is None or value == "":
        return None
    return float(value)


async def import_web_marks(db, workbook: Path) -> int:
    book = load_workbook(workbook, data_only=True)
    imported = 0
    for sheet_name, invite in SHEETS.items():
        if sheet_name not in book.sheetnames:
            continue
        course = (await db.execute(select(ClassroomClass).where(ClassroomClass.invite_code == invite))).scalar_one_or_none()
        if course is None:
            continue
        sheet = book[sheet_name]
        headers = [_header(sheet.cell(1, column).value) for column in range(1, sheet.max_column + 1)]
        columns: list[ClassroomMarkColumn] = []
        position = 0
        for header in headers:
            if header is None:
                columns.append(None)  # type: ignore[arg-type]
                continue
            name, max_score = header
            existing = (
                await db.execute(
                    select(ClassroomMarkColumn).where(ClassroomMarkColumn.class_id == course.id, ClassroomMarkColumn.name == name)
                )
            ).scalar_one_or_none()
            if existing is None:
                existing = ClassroomMarkColumn(class_id=course.id, name=name, max_score=max_score, position=position)
                db.add(existing)
                await db.flush()
            else:
                existing.max_score = max_score
                existing.position = position
            columns.append(existing)
            position += 1

        for row in range(2, sheet.max_row + 1):
            roll = normalize_roll(str(sheet.cell(row, 1).value) if sheet.cell(row, 1).value else None)
            name = sheet.cell(row, 2).value
            if not roll or not name:
                continue
            for column_index, column in enumerate(columns, start=1):
                if column is None:
                    continue
                score = _score(sheet.cell(row, column_index).value)
                entry = (
                    await db.execute(
                        select(ClassroomMarkEntry).where(
                            ClassroomMarkEntry.column_id == column.id,
                            ClassroomMarkEntry.roll_number == roll,
                        )
                    )
                ).scalar_one_or_none()
                if entry is None:
                    db.add(
                        ClassroomMarkEntry(
                            column_id=column.id,
                            roll_number=roll,
                            student_name=str(name).strip(),
                            score=score,
                        )
                    )
                else:
                    entry.student_name = str(name).strip()
                    entry.score = score
                imported += 1
    return imported
