from datetime import date
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import AuthenticatedUser, require_roles
from app.modules.analytics.csv_export import CsvExportService
from app.modules.analytics.schemas import AnalyticsOverviewDto
from app.modules.analytics.service import AnalyticsService

router = APIRouter(prefix="/api/v1/analytics", tags=["M10 - Analytics & Export"])
_analytics_service = AnalyticsService()
_csv_service = CsvExportService()


@router.get("/overview", response_model=ApiResponse[AnalyticsOverviewDto])
async def get_analytics_overview(
    branch_id: Optional[UUID] = Query(default=None, alias="branchId"),
    queue_id: Optional[UUID] = Query(default=None, alias="queueId"),
    from_date: date = Query(alias="from"),
    to_date: date = Query(alias="to"),
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[AnalyticsOverviewDto]:
    data = await _analytics_service.get_overview(
        db, actor, branch_id, queue_id, from_date, to_date
    )
    return ApiResponse(data=data)


@router.get("/export")
async def export_analytics_csv(
    branch_id: Optional[UUID] = Query(default=None, alias="branchId"),
    queue_id: Optional[UUID] = Query(default=None, alias="queueId"),
    from_date: date = Query(alias="from"),
    to_date: date = Query(alias="to"),
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> StreamingResponse:
    filename = f"QRWait_Export_{from_date.strftime('%Y%m%d')}_{to_date.strftime('%Y%m%d')}.csv"
    return StreamingResponse(
        _csv_service.stream_tickets_csv(db, actor, branch_id, queue_id, from_date, to_date),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
