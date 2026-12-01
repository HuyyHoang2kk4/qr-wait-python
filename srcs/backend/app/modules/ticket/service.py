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
    """Xử lý nghiệp vụ Module M5 (Luồng Khách hàng tự lấy số & Theo dõi lượt chờ)."""

    async def get_checkin_context(
        self,
        db: AsyncSession,
        qr_token: str,
        device_token: Optional[str] = None,
    ) -> CheckinContextDto:
        """Lấy thông tin hàng chờ khi khách quét mã QR (màn hình SCR-06), hoặc báo chuyển về vé cũ nếu đã lấy rồi.

        CẦN LÀM:
        1. Tìm Queue theo `qr_token` (BRL-003). Nếu không thấy -> ném lỗi 410 ERR_QR_CODE_REVOKED.
        2. Lấy thông tin Chi nhánh & Tổ chức; đếm số người đang chờ & số quầy đang mở để ước tính thời gian chờ (BRL-004).
        3. Nếu có `device_token`, kiểm tra `find_active_by_device_and_queue`:
           nếu đã có vé đang chờ/được gọi -> điền `active_ticket_id` để giao diện tự chuyển thẳng sang màn hình theo dõi SCR-07 (BRL-009).
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy thông tin trước khi check-in")

    async def create_public_ticket(
        self, db: AsyncSession, req: CreateTicketRequest
    ) -> TicketDetailDto:
        """Khách hàng bấm 'LẤY SỐ NGAY' — Cấp số thứ tự FIFO (Thiết kế chi tiết Mục 5.1).

        CẦN LÀM:
        1. Làm sạch `req.display_name` bằng `sanitize_display_name` (2..30 ký tự). Nếu rỗng -> 400 ERR_NAME_REQUIRED.
        2. Kiểm tra `qr_token` -> sai thì 410 ERR_QR_CODE_REVOKED; kiểm tra `queue.status == OPEN` -> không mở thì 423 ERR_QUEUE_PAUSED_CLOSED.
        3. Kiểm tra quy mô nhóm: `min_party_size <= req.party_size <= max_party_size` (BRL-005) -> sai thì 400 ERR_PARTY_SIZE_INVALID.
        4. Nếu chi nhánh bật GPS (`branch.is_geo_enabled`):
           - Thiếu tọa độ `latitude`/`longitude` -> 403 ERR_GPS_PERMISSION_DENIED.
           - Tính khoảng cách bằng `haversine_meters(...)`; nếu lớn hơn `branch.gps_radius_meters` -> 403 ERR_OUT_OF_GPS_RADIUS (BRL-002).
        5. Chống spam thiết bị (BRL-009): nếu `device_token` đã có vé Active trong hàng chờ này,
           ném lỗi 409 ERR_ACTIVE_TICKET_EXISTS kèm `details={"activeTicketId": str(existing.id)}`.
        6. Khóa dòng Queue (`with_for_update()`), tăng `current_sequence += 1`, ghép mã số `f"{prefix}-{seq:03d}"` (BRL-001).
        7. Thêm `Ticket` (WAITING) + `TicketAuditLog` (NONE -> WAITING), gọi `await db.commit()`.
           (Nếu bắt được lỗi trùng index `IntegrityError` do khách bấm 2 tab cùng lúc -> rollback và trả 409 ERR_ACTIVE_TICKET_EXISTS).
        8. SAU KHI COMMIT: Bắn `STAFF_QUEUE_UPDATED` và `QUEUE_PROGRESS_UPDATED` qua WebSocket.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tạo vé cho khách")

    async def get_public_ticket_detail(
        self,
        db: AsyncSession,
        ticket_id: UUID,
        device_token: Optional[str] = None,
    ) -> TicketDetailDto:
        """Lấy trạng thái mới nhất của vé để hiển thị trên màn hình khách (số người phía trước, thời gian chờ, hạn 15p)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm xem chi tiết vé")

    async def acknowledge_arrival(
        self,
        db: AsyncSession,
        ticket_id: UUID,
        device_token: Optional[str],
    ) -> TicketDetailDto:
        """Đồng bộ 2 chiều: Khách bấm nút 'TÔI ĐANG ĐẾN / ĐÃ TỚI' (FR-022, Thiết kế chi tiết Mục 5.3).

        CẦN LÀM:
        1. Tìm Ticket, kiểm tra khớp `device_token` và `ticket.status == 'CALLED'`.
        2. Đặt `is_acknowledged = True` (vẫn giữ nguyên status = 'CALLED' tới khi nhân viên gặp mặt khách).
        3. Gọi `await db.commit()`.
        4. SAU KHI COMMIT: Bắn `STAFF_CUSTOMER_ACK` lên `/topic/staff/{branchId}` để bật nhãn xanh cho nhân viên thấy.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm khách xác nhận đã tới")

    async def cancel_public_ticket(
        self,
        db: AsyncSession,
        ticket_id: UUID,
        device_token: Optional[str],
        req: CancelTicketRequest,
    ) -> TicketDetailDto:
        """Khách tự hủy vé đang chờ (FR-023, BRL-008).

        CẦN LÀM:
        1. Tìm Ticket và kiểm tra khớp `device_token`.
        2. Chỉ cho hủy khi vé đang `WAITING`; nếu đã chuyển `CALLED`/`SERVING` -> 409 ERR_INVALID_STATE_TRANSITION.
        3. Đổi `status='CANCELLED'`, `cancelled_at=now()`, `cancellation_reason='CUSTOMER_CANCEL'` (tự kiểm tra xung đột `version`).
        4. Ghi `TicketAuditLog` và `await db.commit()`.
        5. SAU KHI COMMIT: Bắn `TICKET_CANCELLED`, `QUEUE_PROGRESS_UPDATED`, `STAFF_QUEUE_UPDATED`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm khách tự hủy vé")


class StaffTicketService:
    """Xử lý nghiệp vụ Module M6 (Nhân viên gọi số), M7 (Phục hồi No-Show), và M9 (Khách vãng lai)."""

    async def get_queue_state(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        counter_id: Optional[UUID] = None,
    ) -> StaffQueueStateDto:
        """Lấy toàn bộ trạng thái hàng chờ cho màn hình Nhân viên (vé đang phục vụ, danh sách chờ, danh sách vắng mặt 15p)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy trạng thái hàng chờ cho nhân viên")

    async def call_next_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        counter_id: UUID,
    ) -> TicketStaffDto:
        """Nhân viên bấm 'GỌI TIẾP THEO' với SKIP LOCKED + Optimistic version + Đồng hồ 2 phút (FR-025, Thiết kế chi tiết 5.2).

        CẦN LÀM:
        1. Kiểm tra `counter_id` tồn tại, đang bật (`is_active=True`) và nhân viên có quyền trên chi nhánh đó (thiếu quầy -> 400 ERR_COUNTER_REQUIRED).
        2. Gọi `lock_next_waiting_ticket(..., skip_locked=True)` để lấy 1 vé WAITING. Nếu hết khách -> 400 ERR_NO_WAITING_TICKETS.
        3. Đổi `status='CALLED'`, gán `counter_id`, `staff_id=actor.user_id`, `called_at=now()`, `recall_count=0`, `is_acknowledged=False`.
           (SQLAlchemy tự tăng cột `version`).
        4. Ghi `TicketAuditLog` (WAITING -> CALLED), gọi `await db.commit()`.
        5. SAU KHI COMMIT:
           - Bắn `TICKET_CALLED` tới `/topic/ticket/{ticketId}` (máy khách rung/chuông)
           - Bắn `TV_CALL_ANNOUNCE` tới `/topic/branch/{branchId}/tv` (TV chớp sáng + Ding Dong + TTS)
           - Bắn `QUEUE_PROGRESS_UPDATED` tới `/topic/queue/{queueId}`
           - Bắn `STAFF_QUEUE_UPDATED` tới `/topic/staff/{branchId}`
        6. Lưu ý BRL-011: Đồng hồ 2 phút ở màn hình Nhân viên chỉ để nhìn cảnh báo, KHÔNG khóa nút Vắng mặt hay Gọi tiếp theo.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm gọi khách tiếp theo")

    async def recall_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Gọi lại khách đang CALLED (tối đa 3 lần, mỗi lần cách nhau ít nhất 15 giây) (FR-026, BRL-006).

        CẦN LÀM:
        1. Kiểm tra `ticket.status == 'CALLED'` và `ticket.version == req.version` (lệch version -> 409 ERR_CONCURRENT_CONFLICT).
        2. Kiểm tra `ticket.recall_count < 3` -> vượt quá ném 400 ERR_RECALL_LIMIT_EXCEEDED.
        3. Kiểm tra `cache.recall_cooldown`: nếu còn trong 15 giây -> ném 429 ERR_RECALL_RATE_LIMITED.
        4. Tăng `recall_count += 1`, cập nhật `last_recalled_at = now()`, lưu `recall_cooldown[str(ticket_id)] = now`.
        5. Commit và SAU KHI COMMIT bắn `TICKET_RECALLED` & `TV_CALL_ANNOUNCE`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm gọi lại khách")

    async def start_serving(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Khách đã tới quầy -> Chuyển CALLED sang SERVING (FR-027, BRL-008).

        CẦN LÀM:
        1. Kiểm tra `ticket.status == 'CALLED'` và khớp `req.version` -> sai ném 409 ERR_CONCURRENT_CONFLICT.
        2. Đổi `status='SERVING'`, `serving_at=now()`, ghi `TicketAuditLog`, `await db.commit()`.
        3. SAU KHI COMMIT: Bắn `TICKET_SERVING` tới máy khách & `TV_STATE_SYNC` tới TV.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm bắt đầu phục vụ")

    async def complete_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Phục vụ xong -> Chuyển SERVING sang COMPLETED (FR-028)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm hoàn tất phục vụ")

    async def mark_no_show(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Đánh dấu khách Vắng mặt (NO_SHOW) kèm 15 phút ân hạn (FR-029, BRL-007, BRL-011).

        CẦN LÀM:
        1. Nhân viên được phép bấm bất cứ lúc nào khi vé đang `CALLED` (không bị bắt chờ hết 2 phút theo BRL-011).
        2. Kiểm tra `req.version`; đổi `status='NO_SHOW'`, `noshow_at=now`, `cancel_scheduled_at=now + 15 phút`, giải phóng `counter_id=None`.
        3. Ghi `TicketAuditLog`, `await db.commit()`.
        4. SAU KHI COMMIT: Bắn `TICKET_NOSHOW` (kèm `cancelScheduledAt` và `serverNow`), `STAFF_QUEUE_UPDATED`, `TV_STATE_SYNC`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm đánh dấu vắng mặt")

    async def restore_no_show_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: VersionedTicketActionRequest,
    ) -> TicketStaffDto:
        """Phục hồi vé NO_SHOW trong vòng 15 phút đưa lên đầu hàng chờ (FR-032, BRL-007).

        CẦN LÀM:
        1. Kiểm tra `ticket.status == 'NO_SHOW'` và `now < ticket.cancel_scheduled_at` (quá 15p -> 410 ERR_NOSHOW_RESTORE_EXPIRED).
        2. Kiểm tra `req.version`; đổi `status='WAITING'`, `is_restored=True`, xóa `noshow_at=None`, `cancel_scheduled_at=None`, `counter_id=None`.
        3. Ghi `TicketAuditLog`, `await db.commit()`.
        4. SAU KHI COMMIT: Bắn `TICKET_RESTORED`, `QUEUE_PROGRESS_UPDATED`, `STAFF_QUEUE_UPDATED`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm phục hồi vé vắng mặt")

    async def transfer_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        ticket_id: UUID,
        req: TransferTicketRequest,
    ) -> TicketStaffDto:
        """Chuyển lượt vé sang Quầy khác hoặc Hàng chờ khác trong cùng chi nhánh (FR-030)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm chuyển quầy/hàng chờ")

    async def create_walkin_ticket(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        req: CreateWalkinRequest,
    ) -> TicketStaffDto:
        """Nhân viên tạo vé thủ công cho khách vãng lai không có smartphone (`is_walkin = True`, không dùng `device_token`) (FR-037, FR-038, BRL-001)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tạo vé khách vãng lai")
