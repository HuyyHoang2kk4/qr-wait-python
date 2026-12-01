from datetime import datetime
from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.ticket.models import Ticket


class TicketRepository:
    """Tầng truy vấn Database cho Vé xếp hàng (Ticket) và Lịch sử chuyển trạng thái (TicketAuditLog)."""

    async def find_active_by_device_and_queue(
        self, db: AsyncSession, queue_id: UUID, device_token: str
    ) -> Optional[Ticket]:
        """Tìm vé đang hoạt động của thiết bị này trong cùng hàng chờ (chống spam nhiều vé - BRL-009).

        CẦN LÀM:
        Viết truy vấn tìm bản ghi thỏa mãn:
        `queue_id == queue_id`, `device_token == device_token`,
        và `status IN ('WAITING', 'CALLED', 'SERVING', 'NO_SHOW')`, giới hạn 1 dòng (`limit(1)`).
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm vé active theo thiết bị")

    async def get_ticket_by_id(self, db: AsyncSession, ticket_id: UUID) -> Optional[Ticket]:
        """Tìm 1 vé theo `ticket_id`."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm vé theo ID")

    async def lock_next_waiting_ticket(
        self, db: AsyncSession, queue_id: UUID, session_id: UUID
    ) -> Optional[Ticket]:
        """Lấy và khóa vé đang chờ tiếp theo theo thứ tự FIFO (dùng PostgreSQL SKIP LOCKED để 2 quầy không gọi trùng - BRL-001, BRL-008).

        CẦN LÀM:
        Chạy câu truy vấn SQLAlchemy 2.0:
            stmt = (
                select(Ticket)
                .where(
                    Ticket.queue_id == queue_id,
                    Ticket.session_id == session_id,
                    Ticket.status == TicketStatus.WAITING.value,
                )
                .order_by(
                    Ticket.is_restored.desc(),     # Vé được phục hồi từ No-Show ưu tiên lên đầu
                    Ticket.sequence_number.asc(),  # Xếp theo số thứ tự tăng dần
                    Ticket.created_at.asc(),
                )
                .limit(1)
                .with_for_update(skip_locked=True) # Bỏ qua dòng đang bị quầy khác khóa
            )
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm khóa và lấy vé tiếp theo")

    async def lock_expired_noshow_batch(
        self, db: AsyncSession, now: datetime, limit: int = 100
    ) -> List[Ticket]:
        """Lấy tối đa `limit` vé NO_SHOW đã quá hạn 15 phút để job ngầm tự hủy (FR-033).

        CẦN LÀM:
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
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách vé No-Show quá hạn")

    async def count_ahead_waiting(self, db: AsyncSession, ticket: Ticket) -> int:
        """Đếm số nhóm khách đang `WAITING` đứng phía trước vé `ticket` trong cùng phiên (BRL-004)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm đếm số khách chờ phía trước")
