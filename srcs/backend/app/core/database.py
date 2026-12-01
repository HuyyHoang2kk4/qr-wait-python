from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings


class Base(DeclarativeBase):
    """Lớp cha cho toàn bộ các bảng dữ liệu (Model) của SQLAlchemy 2.0."""


engine: AsyncEngine = create_async_engine(
    settings.DATABASE_URL,
    pool_size=settings.DB_POOL_SIZE,
    max_overflow=settings.DB_MAX_OVERFLOW,
    pool_pre_ping=True,
    echo=(settings.APP_ENV == "dev"),
)

async_session_factory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Hàm tự động mở phiên làm việc với Database (AsyncSession) cho mỗi request API.

    Việc commit (lưu hẳn) hoặc rollback (hoàn tác) do tầng Service chủ động gọi
    để đảm bảo chỉ bắn WebSocket SAU KHI dữ liệu đã lưu xong vào PostgreSQL.
    """
    async with async_session_factory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
