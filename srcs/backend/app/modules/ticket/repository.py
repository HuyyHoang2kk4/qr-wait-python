from datetime import datetime
from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.ticket.models import Ticket


class TicketRepository:
    """Data access layer for Ticket & TicketAuditLog."""

    async def find_active_by_device_and_queue(
        self, db: AsyncSession, queue_id: UUID, device_token: str
    ) -> Optional[Ticket]:
        """Find active ticket for (queue_id, device_token) enforcing BRL-009.

        TODO:
        SELECT * FROM tickets
        WHERE queue_id = :queue_id
          AND device_token = :device_token
          AND status IN ('WAITING', 'CALLED', 'SERVING', 'NO_SHOW')
        LIMIT 1
        """
        raise NotImplementedError("TODO: Implement find_active_by_device_and_queue")

    async def get_ticket_by_id(self, db: AsyncSession, ticket_id: UUID) -> Optional[Ticket]:
        """TODO: SELECT * FROM tickets WHERE id = :ticket_id."""
        raise NotImplementedError("TODO: Implement get_ticket_by_id")

    async def lock_next_waiting_ticket(
        self, db: AsyncSession, queue_id: UUID, session_id: UUID
    ) -> Optional[Ticket]:
        """Fetch and lock next FIFO waiting ticket using PostgreSQL SKIP LOCKED (BRL-001, BRL-008).

        TODO:
        Execute SQLAlchemy 2.0 statement:
            stmt = (
                select(Ticket)
                .where(
                    Ticket.queue_id == queue_id,
                    Ticket.session_id == session_id,
                    Ticket.status == TicketStatus.WAITING.value,
                )
                .order_by(
                    Ticket.is_restored.desc(),
                    Ticket.sequence_number.asc(),
                    Ticket.created_at.asc(),
                )
                .limit(1)
                .with_for_update(skip_locked=True)
            )
        """
        raise NotImplementedError("TODO: Implement lock_next_waiting_ticket")

    async def lock_expired_noshow_batch(
        self, db: AsyncSession, now: datetime, limit: int = 100
    ) -> List[Ticket]:
        """Fetch up to `limit` NO_SHOW tickets past 15-min grace period with SKIP LOCKED (FR-033).

        TODO:
            stmt = (
                select(Ticket)
                .where(
                    Ticket.status == TicketStatus.NO_SHOW.value,
                    Ticket.cancel_scheduled_at <= now,
                )
                .limit(limit)
                .with_for_update(skip_locked=True)
            )
        """
        raise NotImplementedError("TODO: Implement lock_expired_noshow_batch")

    async def count_ahead_waiting(self, db: AsyncSession, ticket: Ticket) -> int:
        """Count WAITING tickets ahead of `ticket` in the same active session (BRL-004)."""
        raise NotImplementedError("TODO: Implement count_ahead_waiting")
