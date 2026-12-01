from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import AuthenticatedUser, require_roles
from app.modules.organization.schemas import (
    BranchDto,
    BranchTtsResponse,
    CreateBranchRequest,
    LogoUploadResponse,
    OrganizationDto,
    UpdateBranchGeoRequest,
    UpdateBranchRequest,
    UpdateBranchTtsRequest,
    UpdateOrganizationRequest,
)
from app.modules.organization.service import OrganizationService

org_router = APIRouter(prefix="/api/v1/organization", tags=["M2 - Organization"])
branches_router = APIRouter(prefix="/api/v1/branches", tags=["M2 - Branches"])
_service = OrganizationService()


@org_router.get("", response_model=ApiResponse[OrganizationDto])
async def get_organization(
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[OrganizationDto]:
    return ApiResponse(data=await _service.get_organization(db, actor))


@org_router.put("", response_model=ApiResponse[OrganizationDto])
async def update_organization(
    req: UpdateOrganizationRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[OrganizationDto]:
    return ApiResponse(data=await _service.update_organization(db, actor, req))


@org_router.post("/logo", response_model=ApiResponse[LogoUploadResponse])
async def upload_logo(
    file: UploadFile = File(...),
    actor: AuthenticatedUser = Depends(require_roles("OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[LogoUploadResponse]:
    return ApiResponse(data=await _service.upload_logo(db, actor, file))


@branches_router.get("", response_model=ApiResponse[List[BranchDto]])
async def list_branches(
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER", "STAFF")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[BranchDto]]:
    return ApiResponse(data=await _service.list_branches(db, actor))


@branches_router.post(
    "",
    response_model=ApiResponse[BranchDto],
    status_code=status.HTTP_201_CREATED,
)
async def create_branch(
    req: CreateBranchRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[BranchDto]:
    return ApiResponse(data=await _service.create_branch(db, actor, req))


@branches_router.put("/{branch_id}", response_model=ApiResponse[BranchDto])
async def update_branch(
    branch_id: UUID,
    req: UpdateBranchRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[BranchDto]:
    return ApiResponse(data=await _service.update_branch(db, actor, branch_id, req))


@branches_router.patch("/{branch_id}/geo", response_model=ApiResponse[BranchDto])
async def update_branch_geo(
    branch_id: UUID,
    req: UpdateBranchGeoRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[BranchDto]:
    return ApiResponse(data=await _service.update_branch_geo(db, actor, branch_id, req))


@branches_router.patch("/{branch_id}/tts", response_model=ApiResponse[BranchTtsResponse])
async def update_branch_tts(
    branch_id: UUID,
    req: UpdateBranchTtsRequest,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER", "STAFF")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[BranchTtsResponse]:
    return ApiResponse(data=await _service.update_branch_tts(db, actor, branch_id, req))
