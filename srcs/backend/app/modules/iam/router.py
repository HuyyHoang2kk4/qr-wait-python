from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import AuthenticatedUser, get_current_user, require_roles
from app.modules.iam.schemas import (
    AuthTokenResponse,
    CreateUserRequest,
    GoogleAuthRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    UpdateUserStatusRequest,
    UserSummaryDto,
)
from app.modules.iam.service import IamService

auth_router = APIRouter(prefix="/api/v1/auth", tags=["M1 - Auth"])
users_router = APIRouter(prefix="/api/v1/users", tags=["M1 - Users"])
_service = IamService()


@auth_router.post(
    "/register",
    response_model=ApiResponse[AuthTokenResponse],
    status_code=status.HTTP_201_CREATED,
)
async def register(
    req: RegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[AuthTokenResponse]:
    data = await _service.register_organization(db, req)
    return ApiResponse(data=data)


@auth_router.post("/login", response_model=ApiResponse[AuthTokenResponse])
async def login(
    req: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[AuthTokenResponse]:
    data = await _service.login(db, req)
    return ApiResponse(data=data)


@auth_router.post("/google", response_model=ApiResponse[AuthTokenResponse])
async def login_google(
    req: GoogleAuthRequest,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[AuthTokenResponse]:
    data = await _service.login_google(db, req)
    return ApiResponse(data=data)


@auth_router.post("/refresh", response_model=ApiResponse[AuthTokenResponse])
async def refresh_token(
    req: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[AuthTokenResponse]:
    data = await _service.refresh_access_token(db, req)
    return ApiResponse(data=data)


@auth_router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    req: RefreshTokenRequest,
    actor: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    await _service.logout(db, actor, req)


@users_router.get("", response_model=ApiResponse[List[UserSummaryDto]])
async def list_users(
    branch_id: Optional[UUID] = Query(default=None, alias="branchId"),
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[UserSummaryDto]]:
    data = await _service.list_users(db, actor, branch_id)
    return ApiResponse(data=data)


@users_router.post(
    "",
    response_model=ApiResponse[UserSummaryDto],
    status_code=status.HTTP_201_CREATED,
)
async def create_user(
    req: CreateUserRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[UserSummaryDto]:
    data = await _service.create_user(db, actor, req)
    return ApiResponse(data=data)


@users_router.patch("/{user_id}/status", response_model=ApiResponse[UserSummaryDto])
async def update_user_status(
    user_id: UUID,
    req: UpdateUserStatusRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[UserSummaryDto]:
    data = await _service.update_user_status(db, actor, user_id, req)
    return ApiResponse(data=data)
