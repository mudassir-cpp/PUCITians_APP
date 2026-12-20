from app.core.errors import AppError
from app.modules.users.models import User

ADMIN_ROLES = {"university_admin", "platform_admin"}
ANNOUNCER_ROLES = {"faculty", "university_admin", "platform_admin"}
EVENT_ORGANIZER_ROLES = {"faculty", "society", "university_admin", "platform_admin"}


def require_admin(user: User) -> None:
    if user.role not in ADMIN_ROLES:
        raise AppError(403, "forbidden", "This action needs an administrator.")


def can_announce(user: User) -> bool:
    return user.role in ANNOUNCER_ROLES


def can_create_event(user: User) -> bool:
    return user.role in EVENT_ORGANIZER_ROLES or user.role == "student"
