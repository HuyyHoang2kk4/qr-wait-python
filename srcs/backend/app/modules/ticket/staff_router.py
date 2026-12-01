from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import AuthenticatedUser, require_roles
from app.modules.ticket.schemas import (
    CallNextRequest,
    CreateWalkinRequest,
    StaffQueueStateDto,
    TicketStaffDto,
    TransferTicketRequest,
    VersionedTicketActionRequest,
)
from app.modules.ticket.service import StaffTicketService

router = APIRouter(prefix="/api/v1/staff", tags=["M6/M7/M9 - Staff Operations"])
_service = StaffTicketService()


@router.get("/queues/{queue_id}/state", response_model=ApiResponse[StaffQueueStateDto])
async def get_queue_state(
    queue_id: UUID,
    counter_id: Optional[UUID] = Query(default=None, alias="counterId"),
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[StaffQueueStateDto]:
    return ApiResponse(data=await _service.get_queue_state(db, actor, queue_id, counter_id))


@router.post("/queues/{queue_id}/call-next", response_model=ApiResponse[TicketStaffDto])
async def call_next_ticket(
    queue_id: UUID,
    req: CallNextRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.call_next_ticket(db, actor, queue_id, req.counter_id))


@router.post("/tickets/{ticket_id}/recall", response_model=ApiResponse[TicketStaffDto])
async def recall_ticket(
    ticket_id: UUID,
    req: VersionedTicketActionRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.recall_ticket(db, actor, ticket_id, req))


@router.post("/tickets/{ticket_id}/serve", response_model=ApiResponse[TicketStaffDto])
async def start_serving(
    ticket_id: UUID,
    req: VersionedTicketActionRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.start_serving(db, actor, ticket_id, req))


@router.post("/tickets/{ticket_id}/complete", response_model=ApiResponse[TicketStaffDto])
async def complete_ticket(
    ticket_id: UUID,
    req: VersionedTicketActionRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.complete_ticket(db, actor, ticket_id, req))


@router.post("/tickets/{ticket_id}/noshow", response_model=ApiResponse[TicketStaffDto])
async def mark_no_show(
    ticket_id: UUID,
    req: VersionedTicketActionRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.mark_no_show(db, actor, ticket_id, req))


@router.post("/tickets/{ticket_id}/restore", response_model=ApiResponse[TicketStaffDto])
async def restore_no_show_ticket(
    ticket_id: UUID,
    req: VersionedTicketActionRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.restore_no_show_ticket(db, actor, ticket_id, req))


@router.post("/tickets/{ticket_id}/transfer", response_model=ApiResponse[TicketStaffDto])
async def transfer_ticket(
    ticket_id: UUID,
    req: TransferTicketRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.transfer_ticket(db, actor, ticket_id, req))


@router.post(
    "/queues/{queue_id}/walkin",
    response_model=ApiResponse[TicketStaffDto],
    status_code=status.HTTP_201_CREATED,
)
async def create_walkin_ticket(
    queue_id: UUID,
    req: CreateWalkinRequest,
    actor: AuthenticatedUser = Depends(require_roles("STAFF", "MANAGER", "OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TicketStaffDto]:
    return ApiResponse(data=await _service.create_walkin_ticket(db, actor, queue_id, req))
