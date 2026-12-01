from typing import List
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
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


class OrganizationService:
    """Business logic for Module M2 (Organization & Branch)."""

    async def get_organization(
        self, db: AsyncSession, actor: AuthenticatedUser
    ) -> OrganizationDto:
        """TODO: Fetch actor's Organization."""
        raise NotImplementedError("TODO: Implement get_organization")

    async def update_organization(
        self, db: AsyncSession, actor: AuthenticatedUser, req: UpdateOrganizationRequest
    ) -> OrganizationDto:
        """TODO: Update organization name & timezone (OWNER only)."""
        raise NotImplementedError("TODO: Implement update_organization")

    async def upload_logo(
        self, db: AsyncSession, actor: AuthenticatedUser, file: UploadFile
    ) -> LogoUploadResponse:
        """TODO: Read file bytes (<= 2MB), upload to CloudStorageService, update org.logo_url & commit."""
        raise NotImplementedError("TODO: Implement upload_logo")

    async def list_branches(
        self, db: AsyncSession, actor: AuthenticatedUser
    ) -> List[BranchDto]:
        """TODO: Return all branches in org for OWNER, or assigned branches for MANAGER/STAFF."""
        raise NotImplementedError("TODO: Implement list_branches")

    async def create_branch(
        self, db: AsyncSession, actor: AuthenticatedUser, req: CreateBranchRequest
    ) -> BranchDto:
        """TODO: Create physical branch with GPS coordinates (OWNER only)."""
        raise NotImplementedError("TODO: Implement create_branch")

    async def update_branch(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: UpdateBranchRequest,
    ) -> BranchDto:
        """TODO: Verify branch access and update name/address/coordinates."""
        raise NotImplementedError("TODO: Implement update_branch")

    async def update_branch_geo(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: UpdateBranchGeoRequest,
    ) -> BranchDto:
        """Update GPS Radius protection config (30m - 500m) (FR-007, BRL-002).

        TODO:
        1. Verify branch access (OWNER/MANAGER).
        2. Update is_geo_enabled & gps_radius_meters, commit & return BranchDto.
        """
        raise NotImplementedError("TODO: Implement update_branch_geo")

    async def update_branch_tts(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: UpdateBranchTtsRequest,
    ) -> BranchTtsResponse:
        """Toggle TV Display Text-to-Speech setting (FR-036).

        TODO:
        1. Verify branch access (OWNER/MANAGER/STAFF).
        2. Update branch.tts_enabled = req.tts_enabled and commit.
        3. AFTER COMMIT: Broadcast TV_TTS_TOGGLED to /topic/branch/{branchId}/tv.
        """
        raise NotImplementedError("TODO: Implement update_branch_tts")
