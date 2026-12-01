import uuid
from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class QueueStatus(str, Enum):
    OPEN = "OPEN"
    PAUSED = "PAUSED"
    CLOSED = "CLOSED"


class SessionStatus(str, Enum):
    ACTIVE = "ACTIVE"
    CLOSED = "CLOSED"


class Queue(Base):
    __tablename__ = "queues"
    __table_args__ = (UniqueConstraint("branch_id", "prefix", name="uq_queue_branch_prefix"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    branch_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    prefix: Mapped[str] = mapped_column(String(5), nullable=False)
    avg_service_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=10)
    min_party_size: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    max_party_size: Mapped[int] = mapped_column(Integer, nullable=False, default=20)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default=QueueStatus.OPEN.value)
    qr_token: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    rotate_qr_on_session: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    current_sequence: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )


class QueueSession(Base):
    __tablename__ = "queue_sessions"
    __table_args__ = (UniqueConstraint("queue_id", "session_number", name="uq_queue_session_num"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    queue_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("queues.id", ondelete="CASCADE"), nullable=False
    )
    session_number: Mapped[int] = mapped_column(Integer, nullable=False)
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default=SessionStatus.ACTIVE.value
    )


class Counter(Base):
    __tablename__ = "counters"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    branch_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )


class CounterQueue(Base):
    __tablename__ = "counter_queues"

    counter_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("counters.id", ondelete="CASCADE"), primary_key=True
    )
    queue_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("queues.id", ondelete="CASCADE"), primary_key=True
    )
