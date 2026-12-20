from datetime import UTC, datetime, timedelta
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import get_settings
from app.core.errors import AppError
from app.core.security import (
    create_access_token,
    hash_password,
    hash_token,
    new_refresh_token,
    new_verification_code,
    verify_password,
)
from app.modules.auth.schemas import TokenResponse, UserPublic
from app.modules.users.models import (
    EmailVerification,
    PasswordReset,
    RefreshToken,
    StudentProfile,
    User,
    UserCredential,
    UserPrivacySettings,
)

CAMPUS_EMAIL_SUFFIX = "@pucit.edu.pk"


def normalize_email(email: str) -> str:
    return email.strip().lower()


def require_campus_email(email: str) -> str:
    normalized = normalize_email(email)
    if not normalized.endswith(CAMPUS_EMAIL_SUFFIX):
        raise AppError(422, "invalid_email", "Use your @pucit.edu.pk email address.")
    return normalized


def to_public_user(user: User) -> UserPublic:
    status = user.profile.verification_status if user.profile else "unverified"
    return UserPublic(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        email_verified=user.email_verified_at is not None,
        verification_status=status,
        created_at=user.created_at,
    )


async def _load_user_by_email(db: AsyncSession, email: str) -> User | None:
    result = await db.execute(
        select(User)
        .options(
            selectinload(User.credential),
            selectinload(User.profile),
            selectinload(User.privacy),
        )
        .where(User.email == email, User.deleted_at.is_(None))
    )
    return result.scalar_one_or_none()


async def _issue_tokens(db: AsyncSession, user: User) -> TokenResponse:
    settings = get_settings()
    refresh = new_refresh_token()
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=hash_token(refresh),
            expires_at=datetime.now(UTC) + timedelta(days=settings.refresh_token_expire_days),
        )
    )
    await db.commit()
    return TokenResponse(
        access_token=create_access_token(user.id, user.role),
        refresh_token=refresh,
        expires_in=settings.access_token_expire_minutes * 60,
    )


async def _store_code(db: AsyncSession, user_id: UUID, purpose: str) -> str:
    code = new_verification_code()
    expires = datetime.now(UTC) + timedelta(minutes=15)
    if purpose == "verify":
        db.add(EmailVerification(user_id=user_id, code_hash=hash_token(code), expires_at=expires))
    else:
        db.add(PasswordReset(user_id=user_id, code_hash=hash_token(code), expires_at=expires))
    await db.commit()
    return code


async def register_user(db: AsyncSession, full_name: str, email: str, password: str) -> tuple[User, str]:
    email = require_campus_email(email)
    existing = await _load_user_by_email(db, email)
    if existing is not None:
        raise AppError(409, "email_taken", "An account with this email already exists.")

    user = User(email=email, full_name=full_name.strip(), role="student")
    db.add(user)
    await db.flush()
    db.add(UserCredential(user_id=user.id, password_hash=hash_password(password)))
    db.add(StudentProfile(user_id=user.id))
    db.add(UserPrivacySettings(user_id=user.id))
    await db.commit()
    await db.refresh(user)
    code = await _store_code(db, user.id, "verify")
    loaded = await _load_user_by_email(db, email)
    if loaded is None:
        raise AppError(500, "register_failed", "The account could not be created.")
    return loaded, code


async def verify_email(db: AsyncSession, email: str, code: str) -> User:
    email = require_campus_email(email)
    user = await _load_user_by_email(db, email)
    if user is None:
        raise AppError(400, "invalid_code", "That verification code is not valid.")

    result = await db.execute(
        select(EmailVerification)
        .where(
            EmailVerification.user_id == user.id,
            EmailVerification.consumed_at.is_(None),
        )
        .order_by(EmailVerification.created_at.desc())
    )
    record = result.scalars().first()
    now = datetime.now(UTC)
    if record is None or record.code_hash != hash_token(code) or record.expires_at < now:
        raise AppError(400, "invalid_code", "That verification code is not valid or has expired.")

    record.consumed_at = now
    user.email_verified_at = now
    await db.commit()
    loaded = await _load_user_by_email(db, email)
    if loaded is None:
        raise AppError(500, "verify_failed", "Email verification could not be completed.")
    return loaded


async def resend_verification(db: AsyncSession, email: str) -> str | None:
    email = require_campus_email(email)
    user = await _load_user_by_email(db, email)
    if user is None or user.email_verified_at is not None:
        return None
    return await _store_code(db, user.id, "verify")


async def login_user(db: AsyncSession, email: str, password: str) -> tuple[User, TokenResponse]:
    email = normalize_email(email)
    user = await _load_user_by_email(db, email)
    if user is None or user.credential is None or not verify_password(password, user.credential.password_hash):
        raise AppError(401, "invalid_credentials", "Email or password is incorrect.")
    if user.suspended_at is not None:
        raise AppError(403, "account_suspended", "This account is suspended.")
    if user.email_verified_at is None:
        raise AppError(403, "email_not_verified", "Verify your email before signing in.")
    tokens = await _issue_tokens(db, user)
    return user, tokens


async def refresh_session(db: AsyncSession, refresh_token: str) -> TokenResponse:
    token_hash = hash_token(refresh_token)
    result = await db.execute(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    stored = result.scalar_one_or_none()
    now = datetime.now(UTC)
    if stored is None or stored.revoked_at is not None or stored.expires_at < now:
        raise AppError(401, "invalid_refresh", "Your session has expired. Sign in again.")

    user_result = await db.execute(
        select(User).where(User.id == stored.user_id, User.deleted_at.is_(None))
    )
    user = user_result.scalar_one_or_none()
    if user is None or user.suspended_at is not None:
        raise AppError(401, "invalid_refresh", "Your session has expired. Sign in again.")

    stored.revoked_at = now
    replacement = new_refresh_token()
    new_row = RefreshToken(
        user_id=user.id,
        token_hash=hash_token(replacement),
        expires_at=now + timedelta(days=get_settings().refresh_token_expire_days),
    )
    db.add(new_row)
    await db.flush()
    stored.replaced_by_id = new_row.id
    await db.commit()
    settings = get_settings()
    return TokenResponse(
        access_token=create_access_token(user.id, user.role),
        refresh_token=replacement,
        expires_in=settings.access_token_expire_minutes * 60,
    )


async def logout_session(db: AsyncSession, refresh_token: str) -> None:
    result = await db.execute(select(RefreshToken).where(RefreshToken.token_hash == hash_token(refresh_token)))
    stored = result.scalar_one_or_none()
    if stored is not None and stored.revoked_at is None:
        stored.revoked_at = datetime.now(UTC)
        await db.commit()


async def request_password_reset(db: AsyncSession, email: str) -> str | None:
    email = normalize_email(email)
    user = await _load_user_by_email(db, email)
    if user is None:
        return None
    return await _store_code(db, user.id, "reset")


async def reset_password(db: AsyncSession, email: str, code: str, password: str) -> None:
    email = normalize_email(email)
    user = await _load_user_by_email(db, email)
    if user is None or user.credential is None:
        raise AppError(400, "invalid_code", "That reset code is not valid.")
    result = await db.execute(
        select(PasswordReset)
        .where(PasswordReset.user_id == user.id, PasswordReset.consumed_at.is_(None))
        .order_by(PasswordReset.created_at.desc())
    )
    record = result.scalars().first()
    now = datetime.now(UTC)
    if record is None or record.code_hash != hash_token(code) or record.expires_at < now:
        raise AppError(400, "invalid_code", "That reset code is not valid or has expired.")
    record.consumed_at = now
    user.credential.password_hash = hash_password(password)
    tokens = await db.execute(
        select(RefreshToken).where(RefreshToken.user_id == user.id, RefreshToken.revoked_at.is_(None))
    )
    for token in tokens.scalars():
        token.revoked_at = now
    await db.commit()
