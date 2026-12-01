from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import AuthenticatedUser, require_roles
from app.modules.queue.schemas import (
    CounterDto,
    CreateCounterRequest,
    CreateQueueRequest,
    QueueDto,
    QueueSessionDto,
    ResetQueueSessionRequest,
    UpdateCounterRequest,
    UpdateQueueRequest,
    UpdateQueueStatusRequest,
)
from app.modules.queue.service import QueueService

queues_router = APIRouter(prefix="/api/v1", tags=["M3 - Queues & Sessions"])
counters_router = APIRouter(prefix="/api/v1", tags=["M3 - Counters"])
_service = QueueService()


@queues_router.get(
    "/branches/{branch_id}/queues",
    response_model=ApiResponse[List[QueueDto]],
)
async def list_queues(
    branch_id: UUID,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER", "STAFF")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[QueueDto]]:
    return ApiResponse(data=await _service.list_queues(db, actor, branch_id))


@queues_router.post(
    "/branches/{branch_id}/queues",
    response_model=ApiResponse[QueueDto],
    status_code=status.HTTP_201_CREATED,
)
async def create_queue(
    branch_id: UUID,
    req: CreateQueueRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[QueueDto]:
    return ApiResponse(data=await _service.create_queue(db, actor, branch_id, req))


@queues_router.put("/queues/{queue_id}", response_model=ApiResponse[QueueDto])
async def update_queue(
    queue_id: UUID,
    req: UpdateQueueRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[QueueDto]:
    return ApiResponse(data=await _service.update_queue(db, actor, queue_id, req))


@queues_router.patch("/queues/{queue_id}/status", response_model=ApiResponse[QueueDto])
async def update_queue_status(
    queue_id: UUID,
    req: UpdateQueueStatusRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER", "STAFF")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[QueueDto]:
    return ApiResponse(data=await _service.update_queue_status(db, actor, queue_id, req))


@queues_router.post(
    "/queues/{queue_id}/sessions/reset",
    response_model=ApiResponse[QueueSessionDto],
    status_code=status.HTTP_201_CREATED,
)
async def start_new_session(
    queue_id: UUID,
    req: ResetQueueSessionRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER", "STAFF")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[QueueSessionDto]:
    return ApiResponse(data=await _service.start_new_session(db, actor, queue_id, req))


@counters_router.get(
    "/branches/{branch_id}/counters",
    response_model=ApiResponse[List[CounterDto]],
)
async def list_counters(
    branch_id: UUID,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER", "STAFF")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[CounterDto]]:
    return ApiResponse(data=await _service.list_counters(db, actor, branch_id))


@counters_router.post(
    "/branches/{branch_id}/counters",
    response_model=ApiResponse[CounterDto],
    status_code=status.HTTP_201_CREATED,
)
async def create_counter(
    branch_id: UUID,
    req: CreateCounterRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[CounterDto]:
    return ApiResponse(data=await _service.create_counter(db, actor, branch_id, req))


@counters_router.put("/counters/{counter_id}", response_model=ApiResponse[CounterDto])
async def update_counter(
    counter_id: UUID,
    req: UpdateCounterRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[CounterDto]:
    return ApiResponse(data=await _service.update_counter(db, actor, counter_id, req))
