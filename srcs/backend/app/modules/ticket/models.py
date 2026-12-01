import uuid
from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import (
    BigInteger,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Uuid,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class TicketStatus(str, Enum):
    WAITING = "WAITING"
    CALLED = "CALLED"
    SERVING = "SERVING"
    COMPLETED = "COMPLETED"
    NO_SHOW = "NO_SHOW"
    CANCELLED = "CANCELLED"
    EXPIRED = "EXPIRED"


class Ticket(Base):
    __tablename__ = "tickets"
    __table_args__ = (
        Index(
            "idx_tickets_fifo_waiting",
            "queue_id",
            "session_id",
            text("is_restored DESC"),
            text("sequence_number ASC"),
            text("created_at ASC"),
            postgresql_where=text("status = 'WAITING'"),
        ),
        Index(
            "uq_tickets_active_device_per_queue",
            "queue_id",
            "device_token",
            unique=True,
            postgresql_where=text(
                "device_token IS NOT NULL AND status IN ('WAITING', 'CALLED', 'SERVING', 'NO_SHOW')"
            ),
        ),
        Index(
            "idx_tickets_noshow_timeout",
            "cancel_scheduled_at",
            postgresql_where=text("status = 'NO_SHOW'"),
        ),
        Index("idx_tickets_analytics", "queue_id", text("created_at DESC"), "status"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    queue_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("queues.id", ondelete="CASCADE"), nullable=False
    )
    session_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("queue_sessions.id", ondelete="CASCADE"), nullable=False
    )
    counter_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("counters.id", ondelete="SET NULL"), nullable=True
    )
    staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    ticket_number: Mapped[str] = mapped_column(String(20), nullable=False)
    sequence_number: Mapped[int] = mapped_column(Integer, nullable=False)
    display_name: Mapped[str] = mapped_column(String(50), nullable=False)
    notes: Mapped[str | None] = mapped_column(String(255), nullable=True)
    party_size: Mapped[int] = mapped_column(Integer, nullable=False)
    is_walkin: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default=TicketStatus.WAITING.value
    )
    device_token: Mapped[str | None] = mapped_column(String(64), nullable=True)
    recall_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_recalled_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    is_acknowledged: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_restored: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    version: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    called_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    serving_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    noshow_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    cancel_scheduled_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    cancellation_reason: Mapped[str | None] = mapped_column(String(50), nullable=True)

    # Khóa chống xung đột của SQLAlchemy 2.0 (BRL-008): nếu version không khớp sẽ ném StaleDataError -> trả lỗi 409 ERR_CONCURRENT_CONFLICT
    __mapper_args__ = {"version_id_col": version}


class TicketAuditLog(Base):
    __tablename__ = "ticket_audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    ticket_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("tickets.id", ondelete="CASCADE"), nullable=False
    )
    staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    from_status: Mapped[str] = mapped_column(String(20), nullable=False)
    to_status: Mapped[str] = mapped_column(String(20), nullable=False)
    transition_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    note: Mapped[str | None] = mapped_column(String(255), nullable=True)
