import json
from uuid import UUID

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.redis import get_redis
from app.core.security import decode_access_token
from app.modules.campus.models import ConversationMember
from app.modules.users.models import User

router = APIRouter()


class ConnectionManager:
    def __init__(self) -> None:
        self.rooms: dict[str, set[WebSocket]] = {}

    async def connect(self, conversation_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.rooms.setdefault(conversation_id, set()).add(websocket)

    def disconnect(self, conversation_id: str, websocket: WebSocket) -> None:
        room = self.rooms.get(conversation_id)
        if room and websocket in room:
            room.remove(websocket)

    async def broadcast(self, conversation_id: str, payload: dict) -> None:
        for socket in list(self.rooms.get(conversation_id, set())):
            await socket.send_json(payload)


manager = ConnectionManager()


async def publish_message(conversation_id: UUID, message: dict) -> None:
    payload = {"type": "message", "conversation_id": str(conversation_id), "message": message}
    await manager.broadcast(str(conversation_id), payload)
    try:
        await get_redis().publish("pucit.chat", json.dumps(payload))
    except Exception:
        return


async def _user_from_token(token: str) -> User | None:
    try:
        payload = decode_access_token(token)
        user_id = UUID(payload["sub"])
    except Exception:
        return None
    async with SessionLocal() as db:
        user = await db.get(User, user_id)
        if user is None or user.deleted_at is not None or user.suspended_at is not None:
            return None
        return user


@router.websocket("/ws/v1/chat")
async def chat_socket(websocket: WebSocket, token: str, conversation_id: UUID) -> None:
    user = await _user_from_token(token)
    if user is None:
        await websocket.close(code=4401)
        return
    async with SessionLocal() as db:
        member = (
            await db.execute(
                select(ConversationMember).where(
                    ConversationMember.conversation_id == conversation_id,
                    ConversationMember.user_id == user.id,
                )
            )
        ).scalar_one_or_none()
        if member is None:
            await websocket.close(code=4403)
            return
    room = str(conversation_id)
    await manager.connect(room, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            if data.get("type") == "typing":
                await manager.broadcast(room, {"type": "typing", "user_id": str(user.id), "name": user.full_name})
    except WebSocketDisconnect:
        manager.disconnect(room, websocket)
