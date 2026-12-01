from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

scheduler = AsyncIOScheduler()


async def cancel_expired_noshow_tickets() -> None:
    """Background cron job running every 15 seconds to expire NO_SHOW tickets past 15-min grace period (FR-033, BRL-007).

    Matches Detailed Design Section 5.4:
    TODO:
    1. Open AsyncSession from async_session_factory.
    2. Lock batch up to 100 rows using PostgreSQL SKIP LOCKED:
       SELECT * FROM tickets
       WHERE status = 'NO_SHOW' AND cancel_scheduled_at <= NOW()
       LIMIT 100 FOR UPDATE SKIP LOCKED
    3. For each locked ticket:
       - Update status = 'CANCELLED', cancelled_at = NOW(), cancellation_reason = 'NO_SHOW_TIMEOUT_15MIN'.
       - Partial unique index `uq_tickets_active_device_per_queue` automatically frees device_token.
       - Append TicketAuditLog (NO_SHOW -> CANCELLED).
    4. `await db.commit()`.
    5. AFTER COMMIT:
       - Broadcast TICKET_CANCELLED to /topic/ticket/{ticketId}
       - Broadcast STAFF_QUEUE_UPDATED to /topic/staff/{branchId}
    """
    return None


def start_noshow_scheduler() -> None:
    """Start AsyncIOScheduler during FastAPI lifespan startup."""
    if not scheduler.running:
        scheduler.add_job(
            cancel_expired_noshow_tickets,
            trigger=IntervalTrigger(seconds=15),
            id="noshow_auto_cancel_job",
            replace_existing=True,
            max_instances=1,
        )
        scheduler.start()


def stop_noshow_scheduler() -> None:
    """Gracefully shut down scheduler during FastAPI lifespan shutdown."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
