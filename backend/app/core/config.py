from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    app_domain: str = "pucit.app"
    api_base_url: str = "http://localhost:8000"
    media_base_url: str = "http://localhost:8000"

    database_url: str = "postgresql+asyncpg://pucit:pucit@localhost:5432/pucit"
    redis_url: str = "redis://localhost:6379/0"

    jwt_secret_key: str = "dev-only-change-me"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 30

    allowed_origins: str = "http://localhost:8081,http://localhost:19006"
    media_root: str = "media"
    max_upload_bytes: int = 5_000_000

    @property
    def is_development(self) -> bool:
        return self.app_env == "development"

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
