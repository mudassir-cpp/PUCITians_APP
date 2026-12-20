from datetime import datetime
from uuid import UUID


def encode_cursor(created_at: datetime, item_id: UUID) -> str:
    return f"{created_at.isoformat()}|{item_id}"


def decode_cursor(cursor: str | None) -> tuple[datetime, UUID] | None:
    if not cursor:
        return None
    stamp, raw_id = cursor.split("|", 1)
    return datetime.fromisoformat(stamp), UUID(raw_id)
