from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.organization.models import Branch, Organization


class OrganizationRepository:
    """Tầng truy vấn Database cho Tổ chức (Organization) và Chi nhánh (Branch)."""

    async def get_org_by_id(self, db: AsyncSession, org_id: UUID) -> Optional[Organization]:
        """Tìm thông tin tổ chức theo `org_id`."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm tổ chức")

    async def list_branches(
        self, db: AsyncSession, org_id: UUID, user_id: Optional[UUID] = None
    ) -> List[Branch]:
        """Lấy danh sách chi nhánh trong tổ chức (nếu là MANAGER/STAFF thì lọc theo bảng `user_branches`)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách chi nhánh")

    async def get_branch_by_id(self, db: AsyncSession, branch_id: UUID) -> Optional[Branch]:
        """Tìm 1 chi nhánh theo `branch_id`."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm chi nhánh")
