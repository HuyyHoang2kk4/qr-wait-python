from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.ticket.schemas import (
    CancelTicketRequest,
    CheckinContextDto,
    CreateTicketRequest,
    CreateWalkinRequest,
    StaffQueueStateDto,
    TicketDetailDto,
    TicketStaffDto,
    TransferTicketRequest,
    VersionedTicketActionRequest,
)


class PublicTicketService:
    """Business logic for Module M5 (Customer Check-in & Live Tracking)."""

    async def get_checkin_context(
        self,
        db: AsyncSession,
        qr_token: str,
        device_token: Optional[str] = None,
    ) -> CheckinContextDto:
        """Load queue metadata for SCR-06 check-in form or redirect if device already has active ticket.

        TODO:
        1. Look up Queue by qr_token (BRL-003). If missing -> 410 ERR_QR_CODE_REVOKED.
        2. Load Branch & Organization; count WAITING tickets & active counters for estimated_wait_minutes (BRL-004).
        3. If device_token provided, check `find_active_by_device_and_queue`:
           if found, set `active_ticket_id` in response so SCR-06 immediately redirects to SCR-07 (BRL-009).
        """
        raise NotImplementedError("TODO: Implement get_checkin_context")

    async def create_public_ticket(
        self, db: AsyncSession, req: CreateTicketRequest
    ) -> TicketDetailDto:
        """Customer Check-in FIFO Ticket Creation (Detailed Design Section 5.1).

        TODO:
        1. Sanitize `req.display_name` (2..30 chars, strip HTML tags). If empty -> 400 ERR_NAME_REQUIRED.
        2. Validate `qr_token` -> 410 ERR_QR_CODE_REVOKED; check `queue.status == OPEN` -> 423 ERR_QUEUE_PAUSED_CLOSED.
        3. Validate `min_party_size <= req.party_size <= max_party_size` (BRL-005) -> 400 ERR_PARTY_SIZE_INVALID.
        4. If `branch.is_geo_enabled`: require lat/lon -> 403 ERR_GPS_PERMISSION_DENIED;
           compute `haversine_meters(...)`; if > `branch.gps_radius_meters` -> 403 ERR_OUT_OF_GPS_RADIUS (BRL-002).
        5. Anti-spam device check (BRL-009): if active ticket exists for (queue_id, device_token),
           raise 409 ERR_ACTIVE_TICKET_EXISTS with `details={"activeTicketId": str(existing.id)}`.
        6. Lock Queue (`with_for_update()`), increment `current_sequence += 1`, format `{prefix}-{seq:03d}` (BRL-001).
        7. Insert Ticket (WAITING) + TicketAuditLog (NONE -> WAITING), `await db.commit()`.
           (Catch IntegrityError on uq_tickets_active_device_per_queue -> rollback & 409 ERR_ACTIVE_TICKET_EXISTS).
        8. AFTER COMMIT: Broadcast STAFF_QUEUE_UPDATED & QUEUE_PROGRESS_UPDATED.
        """
        raise NotImplementedError("TODO: Implement create_public_ticket")

    async def get_public_ticket_detail(
        self,
        db: AsyncSession,
        ticket_id: UUID,
        device_token: Optional[str] = None,
    ) -> TicketDetailDto:
        """Return live tracking details (ahead_count, estimated_wait_minutes, cancel_scheduled_at, server_now)."""
        raise NotImplementedError("TODO: Implement get_public_ticket_detail")

    async def acknowledge_arrival(
        self,
        db: AsyncSession,
        ticket_id: UUID,
        device_token: Optional[str],
    ) -> TicketDetailDto:
        """2-way arrival acknowledgement (FR-022, Detailed Design Section 5.3).

        TODO:
        1. Load Ticket and verify matching `device_token` and `ticket.status == 'CALLED'`.
        2. Set `is_acknowledged = True` (idempotent if already True; keeps status = CALLED).
        3. Commit DB transaction.
        4. AFTER COMMIT: Broadcast STAFF_CUSTOMER_ACK to /topic/staff/{branchId}.
        """
        raise NotImplementedError("TODO: Implement acknowledge_arrival")

    async def cancel_public_ticket(
        self,
        db: AsyncSession,
        ticket_id: UUID,
        device_token: Optional[str],
        req: CancelTicketRequest,
    ) -> TicketDetailDto:
        """Customer self-cancel active WAITING ticket (FR-023, BRL-008).

        TODO:
        1. Load Ticket, verify matching `device_token`.
        2. Check valid transition (WAITING -> CANCELLED); if already CALLED/SERVING -> 409 ERR_INVALID_STATE_TRANSITION.
        3. Update status='CANCELLED', cancelled_at=now(), cancellation_reason='CUSTOMER_CANCEL'; rely on Optimistic Lock `version`.
        4. Record TicketAuditLog, `await db.commit()`.
        5. AFTER COMMIT: Broadcast TICKET_CANCELLED, QUEUE_PROGRESS_UPDATED, STAFF_QUEUE_UPDATED.
        """
        raise NotImplementedError("TODO: Implement cancel_public_ticket")


class StaffTicketService:
    """Business logic for Modules M6 (Staff Operations), M7 (Restore), and M9 (Walk-in)."""

    async def get_queue_state(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        counter_id: Optional[UUID] = None,
    ) -> StaffQueueStateDto:
        """Return current ticket on counter, waiting list, and 15-min no-show list for SCR-05."""
        raise NotImplementedError("TODO: Implement get_queue_state")

    async def call_next_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        counter_id: UUID,
    ) -> TicketStaffDto:
        """Call Next FIFO Ticket with SKIP LOCKED + Optimistic version + 2-Min Indicator (FR-025, Detailed Design 5.2).

        TODO:
        1. Verify counter_id exists, is_active=True, and actor has branch access (else 400 ERR_COUNTER_REQUIRED / 403).
        2. Lock next WAITING ticket via `lock_next_waiting_ticket(..., skip_locked=True)`. If None -> 400 ERR_NO_WAITING_TICKETS.
        3. Update status='CALLED', counter_id, staff_id=actor.user_id, called_at=now(), recall_count=0, is_acknowledged=False.
           (SQLAlchemy version_id_col automatically increments `version`).
        4. Insert TicketAuditLog (WAITING -> CALLED), `await db.commit()`.
        5. AFTER COMMIT:
           - Broadcast TICKET_CALLED to /topic/ticket/{ticketId}
           - Broadcast TV_CALL_ANNOUNCE to /topic/branch/{branchId}/tv
           - Broadcast QUEUE_PROGRESS_UPDATED to /topic/queue/{queueId}
           - Broadcast STAFF_QUEUE_UPDATED to /topic/staff/{branchId}
        6. Note BRL-011: 2-minute timer on SCR-05 is visual-only; never blocks No-Show or Call Next.
        """
        raise NotImplementedError("TODO: Implement call_next_ticket")

    async def recall_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Recall CALLED ticket (max 3 times, 15s cooldown via TTLCache) (FR-026, BRL-006).

        TODO:
        1. Verify ticket.status == 'CALLED' and `ticket.version == req.version` (else 409 ERR_CONCURRENT_CONFLICT).
        2. Check `ticket.recall_count < 3` -> else 400 ERR_RECALL_LIMIT_EXCEEDED.
        3. Check `cache.recall_cooldown` for ticket_id -> if active raise 429 ERR_RECALL_RATE_LIMITED.
        4. Increment `recall_count += 1`, set `last_recalled_at = now()`, set recall_cooldown[str(ticket_id)] = now.
        5. Commit and AFTER COMMIT broadcast TICKET_RECALLED & TV_CALL_ANNOUNCE.
        """
        raise NotImplementedError("TODO: Implement recall_ticket")

    async def start_serving(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Transition CALLED -> SERVING when customer arrives at counter (FR-027, BRL-008).

        TODO:
        1. Verify ticket.status == 'CALLED' and match `req.version` -> else 409 ERR_CONCURRENT_CONFLICT.
        2. Update status='SERVING', serving_at=now(), write TicketAuditLog, commit.
        3. AFTER COMMIT: Broadcast TICKET_SERVING to /topic/ticket/{ticketId} & TV_STATE_SYNC to TV.
        """
        raise NotImplementedError("TODO: Implement start_serving")

    async def complete_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Transition SERVING -> COMPLETED (FR-028)."""
        raise NotImplementedError("TODO: Implement complete_ticket")

    async def mark_no_show(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Mark CALLED ticket as NO_SHOW with 15-min grace period (FR-029, BRL-007, BRL-011).

        TODO:
        1. Allowed anytime while ticket.status == 'CALLED' (does NOT wait for 2-min timer per BRL-011).
        2. Verify `req.version`; update status='NO_SHOW', noshow_at=now, cancel_scheduled_at=now + 15m, counter_id=None.
        3. Record TicketAuditLog, commit.
        4. AFTER COMMIT: Broadcast TICKET_NOSHOW (with cancelScheduledAt & serverNow), STAFF_QUEUE_UPDATED, TV_STATE_SYNC.
        """
        raise NotImplementedError("TODO: Implement mark_no_show")

    async def restore_no_show_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Restore NO_SHOW ticket back to head of WAITING queue within 15 minutes (FR-032, BRL-007).

        TODO:
        1. Verify ticket.status == 'NO_SHOW' and `now < ticket.cancel_scheduled_at` (else 410 ERR_NOSHOW_RESTORE_EXPIRED).
        2. Verify `req.version`; set status='WAITING', is_restored=True, noshow_at=None, cancel_scheduled_at=None, counter_id=None.
        3. Record TicketAuditLog, commit.
        4. AFTER COMMIT: Broadcast TICKET_RESTORED, QUEUE_PROGRESS_UPDATED, STAFF_QUEUE_UPDATED.
        """
        raise NotImplementedError("TODO: Implement restore_no_show_ticket")

    async def transfer_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: TransferTicketRequest,
    ) -> TicketStaffDto:
        """Transfer ticket to another Counter or Queue within branch (FR-030)."""
        raise NotImplementedError("TODO: Implement transfer_ticket")

    async def create_walkin_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: CreateWalkinRequest,
    ) -> TicketStaffDto:
        """Staff manual walk-in ticket creation (`is_walkin = True`, no `device_token`) (FR-037, FR-038, BRL-001)."""
        raise NotImplementedError("TODO: Implement create_walkin_ticket")
