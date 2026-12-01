from typing import List
from uuid import UUID

from pydantic import Field

from app.core.schemas import CamelModel


class HourlyVolumeDto(CamelModel):
    hour: str
    total_tickets: int
    completed_tickets: int


class StatusBreakdownDto(CamelModel):
    status: str
    count: int


class StaffPerformanceDto(CamelModel):
    staff_id: UUID
    staff_name: str
    served_count: int
    avg_service_minutes: float


class AnalyticsOverviewDto(CamelModel):
    total_tickets: int
    completed_count: int
    noshow_count: int
    cancelled_count: int
    avg_wait_minutes: float
    avg_service_minutes: float
    noshow_rate_percent: float
    hourly_volume: List[HourlyVolumeDto] = Field(default_factory=list)
    status_breakdown: List[StatusBreakdownDto] = Field(default_factory=list)
    staff_ranking: List[StaffPerformanceDto] = Field(default_factory=list)
