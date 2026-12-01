from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import Field

from app.core.schemas import CamelModel
from app.modules.queue.models import QueueStatus
from app.modules.ticket.models import TicketStatus


class CheckinContextDto(CamelModel):
    queue_id: UUID
    queue_name: str
    branch_id: UUID
    branch_name: str
    organization_name: str
    logo_url: Optional[str] = None
    status: QueueStatus
    min_party_size: int
    max_party_size: int
    is_geo_enabled: bool
    gps_radius_meters: int
    waiting_count: int
    estimated_wait_minutes: Optional[int] = None
    active_ticket_id: Optional[UUID] = None


class CreateTicketRequest(CamelModel):
    qr_token: str = Field(min_length=8, max_length=64)
    display_name: str = Field(min_length=2, max_length=30)
    notes: Optional[str] = Field(default=None, max_length=255)
    party_size: int = Field(ge=1)
    device_token: str = Field(min_length=8, max_length=64)
    latitude: Optional[float] = Field(default=None, ge=-90.0, le=90.0)
    longitude: Optional[float] = Field(default=None, ge=-180.0, le=180.0)


class CancelTicketRequest(CamelModel):
    reason: Optional[str] = Field(default=None, max_length=255)


class TicketDetailDto(CamelModel):
    id: UUID
    queue_id: UUID
    queue_name: str
    branch_id: UUID
    branch_name: str
    ticket_number: str
    display_name: str
    notes: Optional[str] = None
    party_size: int
    status: TicketStatus
    counter_name: Optional[str] = None
    ahead_count: int
    estimated_wait_minutes: Optional[int] = None
    recall_count: int
    is_acknowledged: bool
    cancel_scheduled_at: Optional[datetime] = None
    server_now: datetime
    version: int
    created_at: datetime
    called_at: Optional[datetime] = None


class TicketStaffDto(CamelModel):
    id: UUID
    queue_id: UUID
    counter_id: Optional[UUID] = None
    counter_name: Optional[str] = None
    staff_id: Optional[UUID] = None
    ticket_number: str
    sequence_number: int
    display_name: str
    notes: Optional[str] = None
    party_size: int
    is_walkin: bool
    status: TicketStatus
    recall_count: int
    last_recalled_at: Optional[datetime] = None
    is_acknowledged: bool
    is_restored: bool
    version: int
    created_at: datetime
    called_at: Optional[datetime] = None
    serving_at: Optional[datetime] = None
    noshow_at: Optional[datetime] = None
    cancel_scheduled_at: Optional[datetime] = None


class StaffQueueStateDto(CamelModel):
    queue_id: UUID
    queue_name: str
    queue_status: QueueStatus
    current_ticket: Optional[TicketStaffDto] = None
    waiting_list: List[TicketStaffDto] = Field(default_factory=list)
    noshow_list: List[TicketStaffDto] = Field(default_factory=list)


class CallNextRequest(CamelModel):
    counter_id: UUID


class VersionedTicketActionRequest(CamelModel):
    version: int = Field(ge=0)


class TransferTicketRequest(CamelModel):
    target_counter_id: Optional[UUID] = None
    target_queue_id: Optional[UUID] = None
    reason: Optional[str] = Field(default=None, max_length=255)
    version: int = Field(ge=0)


class CreateWalkinRequest(CamelModel):
    display_name: str = Field(min_length=2, max_length=30)
    party_size: int = Field(ge=1)
    notes: Optional[str] = Field(default=None, max_length=255)
