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
    """Xử lý nghiệp vụ Module M3 (Hàng chờ, Phiên reset số & Quầy phục vụ)."""

    async def list_queues(
        self, db: AsyncSession, actor: AuthenticatedUser, branch_id: UUID
    ) -> List[QueueDto]:
        """Kiểm tra quyền chi nhánh và trả về danh sách hàng chờ kèm số người đang đợi."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách hàng chờ")

    async def create_queue(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: CreateQueueRequest,
    ) -> QueueDto:
        """Tạo hàng chờ mới + Phiên #1 + mã qr_token cố định ban đầu (FR-008, BRL-003, BRL-005).

        CẦN LÀM:
        1. Kiểm tra quyền chi nhánh và `max_party_size >= min_party_size` (sai -> 400 ERR_INVALID_INPUT).
        2. Kiểm tra tiền tố (`prefix`) không trùng trong cùng chi nhánh (trùng -> 409 ERR_DUPLICATE_RESOURCE).
        3. Sinh `qr_token = generate_secure_token(32)`.
        4. Lưu `Queue` mới + `QueueSession(session_number=1, status='ACTIVE')`.
        5. Gọi `await db.commit()` và trả về `QueueDto`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tạo hàng chờ")

    async def update_queue(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: UpdateQueueRequest,
    ) -> QueueDto:
        """Kiểm tra giới hạn số người (min/max), cập nhật cấu hình hàng chờ, commit và trả kết quả."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm sửa hàng chờ")

    async def update_queue_status(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: UpdateQueueStatusRequest,
    ) -> QueueDto:
        """Đổi trạng thái hàng chờ OPEN (Mở) / PAUSED (Tạm dừng) / CLOSED (Đóng) (FR-009).

        CẦN LÀM:
        1. Tìm hàng chờ và kiểm tra quyền truy cập chi nhánh.
        2. Cập nhật `status` và `await db.commit()`.
        3. SAU KHI COMMIT: Bắn sự kiện `QUEUE_STATUS_CHANGED` tới `/topic/queue/{queueId}` và `/topic/staff/{branchId}`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm đổi trạng thái hàng chờ")

    async def start_new_session(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: ResetQueueSessionRequest,
    ) -> QueueSessionDto:
        """Mở phiên hàng chờ mới (reset số thứ tự về 001) và cho hết hạn các vé tồn (FR-010, BRL-010, BRL-003).

        CẦN LÀM (theo Thiết kế chi tiết Mục 5.5):
        1. Khóa dòng `Queue` bằng `with_for_update()`.
        2. Tìm `QueueSession` đang `ACTIVE` -> đổi sang `status='CLOSED'`, `ended_at=now()`.
        3. Chuyển hàng loạt vé chưa xong trong phiên cũ (`WAITING`, `CALLED`, `SERVING`, `NO_SHOW`)
           sang `EXPIRED` + ghi bảng lịch sử `TicketAuditLog`.
        4. Tạo `QueueSession` mới với `session_number = phiên_cũ + 1`, `status='ACTIVE'`.
        5. Đặt lại `queue.current_sequence = 0` (BRL-010).
        6. Nếu `queue.rotate_qr_on_session == True`: sinh `queue.qr_token = generate_secure_token(32)` mới.
        7. Gọi `await db.commit()`.
        8. SAU KHI COMMIT:
           - Bắn `TICKET_EXPIRED` tới `/topic/ticket/{ticketId}` cho các vé bị hết hạn.
           - Bắn `QUEUE_SESSION_RESET` tới `/topic/queue/{queueId}`.
           - Nếu có đổi QR, bắn `TV_QR_ROTATED` tới `/topic/branch/{branchId}/tv`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm mở phiên hàng chờ mới")

    async def list_counters(
        self, db: AsyncSession, actor: AuthenticatedUser, branch_id: UUID
    ) -> List[CounterDto]:
        """Kiểm tra quyền chi nhánh và trả về danh sách quầy phục vụ."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách quầy")

    async def create_counter(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: CreateCounterRequest,
    ) -> CounterDto:
        """Tạo quầy phục vụ mới và gắn các hàng chờ mà quầy này xử lý (FR-011)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tạo quầy")

    async def update_counter(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        counter_id: UUID,
        req: UpdateCounterRequest,
    ) -> CounterDto:
        """Cập nhật tên quầy, trạng thái hoạt động và danh sách hàng chờ phụ trách (FR-011)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm cập nhật quầy")
