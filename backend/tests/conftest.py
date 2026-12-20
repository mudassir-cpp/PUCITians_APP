import os

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text

os.environ.setdefault("APP_ENV", "development")
os.environ["DATABASE_URL"] = "postgresql+asyncpg://pucit:pucit@localhost:5432/pucit_test"
os.environ.setdefault("REDIS_URL", "redis://localhost:6379/0")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-with-32-bytes-min")

from app.core.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.modules.users import models  # noqa: F401, E402
from app.modules.campus import models as campus_models  # noqa: F401, E402
from app.modules.classroom import models as classroom_models  # noqa: F401, E402


@pytest.fixture(autouse=True)
async def clean_database():
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.drop_all)
        await connection.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as connection:
        await connection.execute(text("SELECT 1"))


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as async_client:
        yield async_client
