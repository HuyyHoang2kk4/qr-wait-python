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
    """Xử lý nghiệp vụ Module M2 (Hồ sơ Tổ chức & Quản lý Chi nhánh)."""

    async def get_organization(
        self, db: AsyncSession, actor: AuthenticatedUser
    ) -> OrganizationDto:
        """Lấy thông tin hồ sơ tổ chức của người dùng hiện tại."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm xem thông tin tổ chức")

    async def update_organization(
        self, db: AsyncSession, actor: AuthenticatedUser, req: UpdateOrganizationRequest
    ) -> OrganizationDto:
        """Cập nhật tên thương hiệu và múi giờ vận hành (chỉ OWNER)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm cập nhật tổ chức")

    async def upload_logo(
        self, db: AsyncSession, actor: AuthenticatedUser, file: UploadFile
    ) -> LogoUploadResponse:
        """Đọc file ảnh (<= 2MB), đẩy lên CloudStorageService, lưu `logo_url` vào DB và commit."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm cập nhật logo")

    async def list_branches(
        self, db: AsyncSession, actor: AuthenticatedUser
    ) -> List[BranchDto]:
        """Trả về toàn bộ chi nhánh của công ty (với OWNER) hoặc chi nhánh được gán (với MANAGER/STAFF)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách chi nhánh")

    async def create_branch(
        self, db: AsyncSession, actor: AuthenticatedUser, req: CreateBranchRequest
    ) -> BranchDto:
        """Tạo chi nhánh mới kèm địa chỉ và tọa độ GPS (chỉ OWNER)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tạo chi nhánh")

    async def update_branch(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: UpdateBranchRequest,
    ) -> BranchDto:
        """Kiểm tra quyền chi nhánh và cập nhật tên, địa chỉ, tọa độ GPS."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm sửa chi nhánh")

    async def update_branch_geo(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: UpdateBranchGeoRequest,
    ) -> BranchDto:
        """Bật/tắt bảo vệ vị trí GPS và chỉnh bán kính 30m–500m (FR-007, BRL-002).

        CẦN LÀM:
        1. Kiểm tra quyền truy cập chi nhánh (OWNER/MANAGER).
        2. Cập nhật `is_geo_enabled` & `gps_radius_meters`, `await db.commit()` và trả về `BranchDto`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm cấu hình GPS chi nhánh")

    async def update_branch_tts(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
        req: UpdateBranchTtsRequest,
    ) -> BranchTtsResponse:
        """Bật/tắt giọng đọc Text-to-Speech (TTS) trên màn hình TV Display (FR-036).

        CẦN LÀM:
        1. Kiểm tra quyền chi nhánh (OWNER/MANAGER/STAFF).
        2. Cập nhật `branch.tts_enabled = req.tts_enabled` và `await db.commit()`.
        3. SAU KHI COMMIT: Bắn sự kiện `TV_TTS_TOGGLED` lên kênh `/topic/branch/{branchId}/tv`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm bật/tắt loa TTS")
