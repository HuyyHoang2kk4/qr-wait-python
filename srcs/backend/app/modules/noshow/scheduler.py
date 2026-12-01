from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

scheduler = AsyncIOScheduler()


async def cancel_expired_noshow_tickets() -> None:
    """Job chạy ngầm mỗi 15 giây để tự động hủy các vé NO_SHOW quá hạn 15 phút (FR-033, BRL-007).

    CẦN LÀM (theo Thiết kế chi tiết Mục 5.4):
    1. Mở phiên kết nối Database từ `async_session_factory`.
    2. Khóa tối đa 100 vé hết hạn bằng `SKIP LOCKED`:
       SELECT * FROM tickets
       WHERE status = 'NO_SHOW' AND cancel_scheduled_at <= NOW()
       LIMIT 100 FOR UPDATE SKIP LOCKED
    3. Với từng vé tìm thấy:
       - Đổi `status = 'CANCELLED'`, `cancelled_at = NOW()`, `cancellation_reason = 'NO_SHOW_TIMEOUT_15MIN'`.
       - Nhờ Partial Unique Index `uq_tickets_active_device_per_queue`, `device_token` tự động được giải phóng để khách lấy số mới.
       - Ghi `TicketAuditLog` (NO_SHOW -> CANCELLED).
    4. Gọi `await db.commit()`.
    5. SAU KHI COMMIT:
       - Bắn `TICKET_CANCELLED` xuống `/topic/ticket/{ticketId}`
       - Bắn `STAFF_QUEUE_UPDATED` lên `/topic/staff/{branchId}`
    """
    return None


def start_noshow_scheduler() -> None:
    """Khởi động bộ lập lịch chạy ngầm 15 giây khi FastAPI bắt đầu chạy."""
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
    """Tắt bộ lập lịch gọn gàng khi server dừng."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
