from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.modules.classroom import service
from app.modules.users.models import User

router = APIRouter(prefix="/classroom", tags=["classroom"])


class ClassCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    program: str = Field(min_length=2, max_length=8)
    batch: int
    section: str = Field(min_length=1, max_length=1)


class JoinRequest(BaseModel):
    code: str = Field(min_length=2, max_length=16)


class AnnouncementCreate(BaseModel):
    body: str = Field(min_length=1, max_length=4000)


class AssignmentCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    details: str = Field(min_length=2, max_length=4000)
    due_at: str | None = None


class MaterialCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    details: str = Field(min_length=2, max_length=4000)


class SubmissionCreate(BaseModel):
    body: str = Field(min_length=1, max_length=4000)


@router.get("/classes")
async def classes(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.list_classes(db, user)


@router.post("/classes", status_code=201)
async def create_class(payload: ClassCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.create_class(db, user, payload.model_dump())


@router.post("/join")
async def join_class(payload: JoinRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.join_class(db, user, payload.code)


@router.get("/classes/{class_id}")
async def class_detail(class_id: UUID, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await service.class_detail(db, user, class_id)


@router.post("/classes/{class_id}/announcements", status_code=201)
async def create_announcement(
    class_id: UUID,
    payload: AnnouncementCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.post_announcement(db, user, class_id, payload.body)


@router.post("/classes/{class_id}/assignments", status_code=201)
async def create_assignment(
    class_id: UUID,
    payload: AssignmentCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.post_assignment(db, user, class_id, payload.model_dump())


@router.post("/classes/{class_id}/materials", status_code=201)
async def create_material(
    class_id: UUID,
    payload: MaterialCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.post_material(db, user, class_id, payload.model_dump())


@router.post("/assignments/{assignment_id}/submissions")
async def submit_assignment(
    assignment_id: UUID,
    payload: SubmissionCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await service.submit_assignment(db, user, assignment_id, payload.body)
