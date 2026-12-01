from datetime import date
from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.analytics.schemas import AnalyticsOverviewDto


class AnalyticsService:
    """Business logic for Module M10 (KPI Analytics Overview)."""

    async def get_overview(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: Optional[UUID],
        queue_id: Optional[UUID],
        from_date: date,
        to_date: date,
    ) -> AnalyticsOverviewDto:
        """Compute branch/queue KPIs, hourly bar chart, status donut & staff ranking (FR-039).

        Matches Detailed Design Section 5.7:
        TODO:
        1. Validate `(to_date - from_date).days <= 90` (else 400 ERR_INVALID_INPUT).
        2. Enforce branch/org access for actor (OWNER/MANAGER).
        3. Execute PostgreSQL native aggregation:
           - `DATE_TRUNC('hour', created_at AT TIME ZONE org.timezone)`
           - `avgWaitMinutes = AVG(EXTRACT(EPOCH FROM (called_at - created_at))) / 60.0`
           - `avgServiceMinutes = AVG(EXTRACT(EPOCH FROM (completed_at - serving_at))) / 60.0`
           - `noshowRate = COUNT(*) FILTER (WHERE cancellation_reason = 'NO_SHOW_TIMEOUT_15MIN') * 100.0 / NULLIF(COUNT(*), 0)`
        4. Return AnalyticsOverviewDto.
        """
        raise NotImplementedError("TODO: Implement get_overview")
