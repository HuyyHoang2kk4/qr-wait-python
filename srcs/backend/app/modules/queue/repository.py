from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.queue.models import Counter, Queue, QueueSession


class QueueRepository:
    """Data access layer for Queue, QueueSession, and Counter."""

    async def list_queues_by_branch(self, db: AsyncSession, branch_id: UUID) -> List[Queue]:
        """TODO: Query all queues for branch_id ordered by created_at ASC."""
        raise NotImplementedError("TODO: Implement list_queues_by_branch")

    async def get_queue_by_id(
        self, db: AsyncSession, queue_id: UUID, for_update: bool = False
    ) -> Optional[Queue]:
        """TODO: Query Queue by id; if for_update=True apply .with_for_update()."""
        raise NotImplementedError("TODO: Implement get_queue_by_id")

    async def get_queue_by_qr_token(self, db: AsyncSession, qr_token: str) -> Optional[Queue]:
        """TODO: Query Queue by exact qr_token (BRL-003)."""
        raise NotImplementedError("TODO: Implement get_queue_by_qr_token")

    async def get_active_session(
        self, db: AsyncSession, queue_id: UUID
    ) -> Optional[QueueSession]:
        """TODO: SELECT * FROM queue_sessions WHERE queue_id = :queue_id AND status = 'ACTIVE'."""
        raise NotImplementedError("TODO: Implement get_active_session")

    async def list_counters_by_branch(self, db: AsyncSession, branch_id: UUID) -> List[Counter]:
        """TODO: Query counters in branch along with mapped counter_queues."""
        raise NotImplementedError("TODO: Implement list_counters_by_branch")

    async def get_counter_by_id(self, db: AsyncSession, counter_id: UUID) -> Optional[Counter]:
        """TODO: SELECT * FROM counters WHERE id = :counter_id."""
        raise NotImplementedError("TODO: Implement get_counter_by_id")
