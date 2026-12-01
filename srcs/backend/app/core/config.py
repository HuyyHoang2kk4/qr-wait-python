from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Cấu hình hệ thống đọc tự động từ file .env hoặc biến môi trường."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_ENV: str = "dev"
    APP_NAME: str = "QR-Wait API"
    PUBLIC_BASE_URL: str = "http://localhost:5173"
    CORS_ORIGINS: str = "http://localhost:5173"

    DATABASE_URL: str = "postgresql+asyncpg://qrwait:qrwait_dev_password@localhost:5432/qrwait"
    DB_POOL_SIZE: int = 5
    DB_MAX_OVERFLOW: int = 5

    JWT_SECRET: str = "dev-secret-change-me-in-production-32bytes"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_EXPIRES_MINUTES: int = 60
    JWT_REFRESH_EXPIRES_DAYS: int = 30

    GOOGLE_CLIENT_ID: str = ""

    STORAGE_PROVIDER: str = "supabase"
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_KEY: str = ""
    SUPABASE_LOGO_BUCKET: str = "logos"
    CLOUDINARY_URL: str = ""

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
