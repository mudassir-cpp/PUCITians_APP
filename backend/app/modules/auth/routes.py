from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.modules.auth import service
from app.modules.auth.schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    RegisterResponse,
    ResendVerificationRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserPublic,
    VerifyEmailRequest,
)
from app.modules.users.models import User

router = APIRouter(prefix="/auth", tags=["auth"])


def _dev_code(code: str | None) -> str | None:
    if code and get_settings().is_development:
        return code
    return None


@router.post("/register", response_model=RegisterResponse, status_code=201)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)) -> RegisterResponse:
    user, code = await service.register_user(db, payload.full_name, str(payload.email), payload.password)
    return RegisterResponse(
        user=service.to_public_user(user),
        verification_required=True,
        dev_verification_code=_dev_code(code),
    )


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    _, tokens = await service.login_user(db, str(payload.email), payload.password)
    return tokens


@router.post("/refresh", response_model=TokenResponse)
async def refresh(payload: RefreshRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    return await service.refresh_session(db, payload.refresh_token)


@router.post("/logout", response_model=MessageResponse)
async def logout(payload: RefreshRequest, db: AsyncSession = Depends(get_db)) -> MessageResponse:
    await service.logout_session(db, payload.refresh_token)
    return MessageResponse(message="Signed out.")


@router.post("/verify-email", response_model=UserPublic)
async def verify_email(payload: VerifyEmailRequest, db: AsyncSession = Depends(get_db)) -> UserPublic:
    user = await service.verify_email(db, str(payload.email), payload.code)
    return service.to_public_user(user)


@router.post("/resend-verification", response_model=MessageResponse)
async def resend_verification(
    payload: ResendVerificationRequest, db: AsyncSession = Depends(get_db)
) -> MessageResponse:
    code = await service.resend_verification(db, str(payload.email))
    return MessageResponse(
        message="If that account still needs verification, a new code was issued.",
        dev_code=_dev_code(code),
    )


@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(
    payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)
) -> MessageResponse:
    code = await service.request_password_reset(db, str(payload.email))
    return MessageResponse(
        message="If that email is registered, reset instructions were issued.",
        dev_code=_dev_code(code),
    )


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)) -> MessageResponse:
    await service.reset_password(db, str(payload.email), payload.code, payload.password)
    return MessageResponse(message="Password updated. Sign in with the new password.")


@router.get("/me", response_model=UserPublic)
async def me(user: User = Depends(get_current_user)) -> UserPublic:
    return service.to_public_user(user)
