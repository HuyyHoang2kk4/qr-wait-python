from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import Field

from app.core.schemas import CamelModel


class ScreenTokenResponse(CamelModel):
    token: str
    display_url: str


class TvServingCardDto(CamelModel):
    counter_id: UUID
    counter_name: str
    ticket_id: Optional[UUID] = None
    ticket_number: Optional[str] = None
    display_name: Optional[str] = None
    status: Optional[str] = None
    called_at: Optional[datetime] = None


class TvQueueQrDto(CamelModel):
    queue_id: UUID
    queue_name: str
    prefix: str
    qr_token: str
    qr_url: str
    waiting_count: int


class TvDisplayBootstrapDto(CamelModel):
    branch_id: UUID
    branch_name: str
    organization_name: str
    logo_url: Optional[str] = None
    tts_enabled: bool
    serving_cards: List[TvServingCardDto] = Field(default_factory=list)
    recent_called: List[TvServingCardDto] = Field(default_factory=list)
    queues_qr: List[TvQueueQrDto] = Field(default_factory=list)
