from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import extract_device_token
from app.modules.ticket.schemas import (
    CancelTicketRequest,
    CheckinContextDto,
    CreateTicketRequest,
    TicketDetailDto,
)
from app.modules.ticket.service import PublicTicketService

router = APIRouter(prefix="/api/v1/public", tags=["M5 - Public Customer Check-in & Tracking"])
_service = PublicTicketService()


@router.get("/checkin/{qr_token}", response_model=ApiResponse[CheckinContextDto])
async def get_checkin_context(
    qr_token: str,
    device_token: Optional[str] = Depends(extract_device_token),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[CheckinContextDto]:
    return ApiResponse(data=await _service.get_checkin_context(db, qr_token, device_token))


@router.post(
    "/tickets",
    response_model=ApiResponse[TicketDetailDto],
    status_code=status.HTTP_201_CREATED,
)
async def create_public_ticket(
    req: CreateTicketRequest,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketDetailDto]:
    return ApiResponse(data=await _service.create_public_ticket(db, req))


@router.get("/tickets/{ticket_id}", response_model=ApiResponse[TicketDetailDto])
async def get_public_ticket_detail(
    ticket_id: UUID,
    device_token: Optional[str] = Depends(extract_device_token),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketDetailDto]:
    return ApiResponse(data=await _service.get_public_ticket_detail(db, ticket_id, device_token))


@router.post("/tickets/{ticket_id}/ack", response_model=ApiResponse[TicketDetailDto])
async def acknowledge_arrival(
    ticket_id: UUID,
    device_token: Optional[str] = Depends(extract_device_token),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketDetailDto]:
    return ApiResponse(data=await _service.acknowledge_arrival(db, ticket_id, device_token))


@router.post("/tickets/{ticket_id}/cancel", response_model=ApiResponse[TicketDetailDto])
async def cancel_public_ticket(
    ticket_id: UUID,
    req: CancelTicketRequest,
    device_token: Optional[str] = Depends(extract_device_token),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketDetailDto]:
    return ApiResponse(data=await _service.cancel_public_ticket(db, ticket_id, device_token, req))
