from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.qr.schemas import PosterFormat, PosterPaper, RotateQrResponse


class QrPosterService:
    """Xử lý nghiệp vụ Module M4 (Đổi mã QR chống gian lận & Xuất Poster in 300 DPI)."""

    async def rotate_qr_token(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
    ) -> RotateQrResponse:
        """Đổi mã qr_token mới thủ công mà không làm gián đoạn khách đang chờ (FR-013, BRL-003).

        CẦN LÀM:
        1. Khóa dòng `Queue` (`with_for_update()`) và kiểm tra quyền chi nhánh.
        2. Sinh mã mới `queue.qr_token = generate_secure_token(32)`.
        3. Gọi `await db.commit()` (từ giây này mã QR cũ quét vào sẽ bị báo 410 ERR_QR_CODE_REVOKED).
        4. SAU KHI COMMIT: Bắn `TV_QR_ROTATED` tới `/topic/branch/{branchId}/tv` để TV tự đổi ảnh QR mới.
        5. Trả về `RotateQrResponse(qr_token=..., qr_url=f"{settings.PUBLIC_BASE_URL}/c/{qr_token}")`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm đổi mã QR mới")

    async def generate_poster_bytes(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        fmt: PosterFormat,
        paper: PosterPaper,
        accent_color: str = "#4F46E5",
    ) -> tuple[bytes, str, str]:
        """Tạo file Poster QR chất lượng cao 300 DPI dạng PDF (ReportLab) hoặc PNG (qrcode + Pillow) (FR-012).

        CẦN LÀM:
        1. Lấy thông tin Queue, Branch, Organization và kiểm tra quyền chi nhánh.
        2. Tạo link check-in: `{settings.PUBLIC_BASE_URL}/c/{queue.qr_token}`.
        3. Vẽ mã QR sắc nét bằng `qrcode.QRCode(error_correction=ERROR_CORRECT_H)`.
        4. Nếu `fmt == PNG`: ghép khung Poster A4/A5/DESK bằng Pillow -> trả về bytes.
        5. Nếu `fmt == PDF`: vẽ file PDF bằng ReportLab kèm tên quán, tên chi nhánh, mã QR -> trả về bytes.
        6. Trả về bộ 3 giá trị: `(dữ_liệu_bytes, loại_file_media_type, tên_file)`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm xuất poster QR")
