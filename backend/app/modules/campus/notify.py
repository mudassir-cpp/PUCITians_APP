from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.campus.models import Notification


async def notify(
    db: AsyncSession,
    user_id: UUID,
    kind: str,
    title: str,
    body: str,
    resource_type: str | None = None,
    resource_id: UUID | None = None,
) -> None:
    if user_id is None:
        return
    db.add(
        Notification(
            user_id=user_id,
            kind=kind,
            title=title,
            body=body[:400],
            resource_type=resource_type,
            resource_id=resource_id,
        )
    )
