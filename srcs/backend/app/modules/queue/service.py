from typing import List
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.queue.schemas import (
    CounterDto,
    CreateCounterRequest,
    CreateQueueRequest,
    QueueDto,
    QueueSessionDto,
    ResetQueueSessionRequest,
    UpdateCounterRequest,
    UpdateQueueRequest,
    UpdateQueueStatusRequest,
)


class QueueService:
    """Business logic for Module M3 (Queue, Session & Counter)."""

    async def list_queues(
        self, db: AsyncSession, actor: AuthenticatedUser, branch_id: UUID
    ) -> List[QueueDto]:
        """TODO: Verify branch access and return QueueDto list with live waiting_count."""
        raise NotImplementedError("TODO: Implement list_queues")

    async def create_queue(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: CreateQueueRequest,
    ) -> QueueDto:
        """Create Queue + initial QueueSession #1 + permanent qr_token (FR-008, BRL-003, BRL-005).

        TODO:
        1. Verify branch access and max_party_size >= min_party_size (else ERR_INVALID_INPUT).
        2. Check prefix uniqueness in branch -> else 409 ERR_DUPLICATE_RESOURCE.
        3. Generate qr_token = generate_secure_token(32).
        4. Insert Queue + initial QueueSession(session_number=1, status='ACTIVE').
        5. Commit and return QueueDto.
        """
        raise NotImplementedError("TODO: Implement create_queue")

    async def update_queue(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: UpdateQueueRequest,
    ) -> QueueDto:
        """TODO: Validate party size bounds, update queue config, commit & return QueueDto."""
        raise NotImplementedError("TODO: Implement update_queue")

    async def update_queue_status(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: UpdateQueueStatusRequest,
    ) -> QueueDto:
        """Update queue OPEN / PAUSED / CLOSED status (FR-009).

        TODO:
        1. Load queue and verify branch access.
        2. Update status and commit.
        3. AFTER COMMIT: Broadcast QUEUE_STATUS_CHANGED to /topic/queue/{queueId} and /topic/staff/{branchId}.
        """
        raise NotImplementedError("TODO: Implement update_queue_status")

    async def start_new_session(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: ResetQueueSessionRequest,
    ) -> QueueSessionDto:
        """Start new QueueSession, reset sequence to 001 & expire pending tickets (FR-010, BRL-010, BRL-003).

        Matches Detailed Design Section 5.5:
        TODO:
        1. Lock Queue row with `with_for_update()`.
        2. Find active QueueSession -> update status='CLOSED', ended_at=now().
        3. Bulk update all pending tickets in old session (status IN WAITING/CALLED/SERVING/NO_SHOW)
           to status='EXPIRED' + insert TicketAuditLog rows.
        4. Create new QueueSession(session_number=old+1, status='ACTIVE', started_at=now()).
        5. Reset queue.current_sequence = 0 (BRL-010).
        6. If queue.rotate_qr_on_session is True: generate new queue.qr_token = generate_secure_token(32).
        7. Commit transaction.
        8. AFTER COMMIT:
           - Broadcast TICKET_EXPIRED to /topic/ticket/{ticketId} for expired tickets.
           - Broadcast QUEUE_SESSION_RESET to /topic/queue/{queueId}.
           - If QR rotated, broadcast TV_QR_ROTATED to /topic/branch/{branchId}/tv.
        """
        raise NotImplementedError("TODO: Implement start_new_session")

    async def list_counters(
        self, db: AsyncSession, actor: AuthenticatedUser, branch_id: UUID
    ) -> List[CounterDto]:
        """TODO: Verify branch access and return counters in branch."""
        raise NotImplementedError("TODO: Implement list_counters")

    async def create_counter(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: CreateCounterRequest,
    ) -> CounterDto:
        """TODO: Create physical Counter and CounterQueue links (FR-011)."""
        raise NotImplementedError("TODO: Implement create_counter")

    async def update_counter(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        counter_id: UUID,
        req: UpdateCounterRequest,
    ) -> CounterDto:
        """TODO: Update counter name, is_active, and queue_ids mapping (FR-011)."""
        raise NotImplementedError("TODO: Implement update_counter")
