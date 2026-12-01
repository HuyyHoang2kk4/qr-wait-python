from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import Field

from app.core.schemas import CamelModel
from app.modules.queue.models import QueueStatus, SessionStatus


class QueueDto(CamelModel):
    id: UUID
    branch_id: UUID
    name: str
    prefix: str
    avg_service_minutes: int
    min_party_size: int
    max_party_size: int
    status: QueueStatus
    qr_token: str
    rotate_qr_on_session: bool
    current_sequence: int
    waiting_count: int = 0
    created_at: datetime


class CreateQueueRequest(CamelModel):
    name: str = Field(min_length=2, max_length=100)
    prefix: str = Field(min_length=1, max_length=3, pattern=r"^[A-Z]{1,3}$")
    avg_service_minutes: int = Field(default=10, ge=1, le=240)
    min_party_size: int = Field(default=1, ge=1)
    max_party_size: int = Field(default=20, ge=1)
    rotate_qr_on_session: bool = False


class UpdateQueueRequest(CamelModel):
    name: str = Field(min_length=2, max_length=100)
    avg_service_minutes: int = Field(ge=1, le=240)
    min_party_size: int = Field(ge=1)
    max_party_size: int = Field(ge=1)
    rotate_qr_on_session: bool


class UpdateQueueStatusRequest(CamelModel):
    status: QueueStatus


class ResetQueueSessionRequest(CamelModel):
    confirm_expire_pending: bool = True


class QueueSessionDto(CamelModel):
    id: UUID
    queue_id: UUID
    session_number: int
    started_at: datetime
    ended_at: Optional[datetime] = None
    status: SessionStatus
    new_qr_token: Optional[str] = None


class CounterDto(CamelModel):
    id: UUID
    branch_id: UUID
    name: str
    is_active: bool
    queue_ids: List[UUID] = Field(default_factory=list)
    created_at: datetime


class CreateCounterRequest(CamelModel):
    name: str = Field(min_length=1, max_length=50)
    queue_ids: List[UUID] = Field(default_factory=list)


class UpdateCounterRequest(CamelModel):
    name: str = Field(min_length=1, max_length=50)
    is_active: bool
    queue_ids: List[UUID] = Field(default_factory=list)
