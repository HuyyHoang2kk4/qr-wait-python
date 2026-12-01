from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.display.schemas import ScreenTokenResponse, TvDisplayBootstrapDto


class DisplayService:
    """Xử lý nghiệp vụ Module M8 (Quản lý đường dẫn TV Display công cộng)."""

    async def generate_screen_token(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
    ) -> ScreenTokenResponse:
        """Tạo hoặc xoay vòng khóa bí mật 64 ký tự cho màn hình Smart TV (FR-034).

        CẦN LÀM:
        1. Kiểm tra quyền chi nhánh (OWNER/MANAGER).
        2. Vô hiệu hóa các token cũ của `branch_id`.
        3. Tạo `ScreenToken(token=generate_secure_token(48), is_active=True)` và `await db.commit()`.
        4. Trả về `ScreenTokenResponse(token=..., display_url=f"{settings.PUBLIC_BASE_URL}/display/{token}")`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tạo ScreenToken cho TV")

    async def get_tv_bootstrap(
        self, db: AsyncSession, screen_token: str
    ) -> TvDisplayBootstrapDto:
        """Lấy dữ liệu ban đầu cho màn hình TV Display (chỉ đọc - FR-035).

        CẦN LÀM:
        1. Kiểm tra `screen_token` có hợp lệ và `is_active == True` không -> sai ném 401 ERR_SCREEN_TOKEN_INVALID.
        2. Lấy thông tin Chi nhánh, Tổ chức, các Quầy kèm vé đang CALLED/SERVING,
           danh sách vừa gọi gần đây, và các Hàng chờ kèm `qr_token` hiện tại + số người đang đợi.
        3. Trả về `TvDisplayBootstrapDto`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy dữ liệu màn hình TV")
