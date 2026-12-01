from datetime import date
from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.analytics.schemas import AnalyticsOverviewDto


class AnalyticsService:
    """Xử lý nghiệp vụ Module M10 (Thống kê KPI vận hành)."""

    async def get_overview(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: Optional[UUID],
        queue_id: Optional[UUID],
        from_date: date,
        to_date: date,
    ) -> AnalyticsOverviewDto:
        """Tính các chỉ số KPI, biểu đồ cột theo giờ, biểu đồ tròn trạng thái & xếp hạng nhân viên (FR-039).

        CẦN LÀM (theo Thiết kế chi tiết Mục 5.7):
        1. Kiểm tra khoảng ngày `(to_date - from_date).days <= 90` (quá 90 ngày -> 400 ERR_INVALID_INPUT).
        2. Kiểm tra quyền truy cập chi nhánh/tổ chức (OWNER/MANAGER).
        3. Chạy câu lệnh tổng hợp trực tiếp trên PostgreSQL:
           - Nhóm theo giờ: `DATE_TRUNC('hour', created_at AT TIME ZONE org.timezone)`
           - Thời gian chờ TB: `AVG(EXTRACT(EPOCH FROM (called_at - created_at))) / 60.0`
           - Thời gian phục vụ TB: `AVG(EXTRACT(EPOCH FROM (completed_at - serving_at))) / 60.0`
           - Tỷ lệ vắng mặt: `COUNT(*) FILTER (WHERE cancellation_reason = 'NO_SHOW_TIMEOUT_15MIN') * 100.0 / NULLIF(COUNT(*), 0)`
        4. Trả về `AnalyticsOverviewDto`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm thống kê Analytics")
