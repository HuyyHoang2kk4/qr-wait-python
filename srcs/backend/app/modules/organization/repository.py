from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.organization.models import Branch, Organization


class OrganizationRepository:
    """Data access layer for Organization and Branch."""

    async def get_org_by_id(self, db: AsyncSession, org_id: UUID) -> Optional[Organization]:
        """TODO: SELECT * FROM organizations WHERE id = :org_id."""
        raise NotImplementedError("TODO: Implement get_org_by_id")

    async def list_branches(
        self, db: AsyncSession, org_id: UUID, user_id: Optional[UUID] = None
    ) -> List[Branch]:
        """TODO: List branches for org; if user_id provided (MANAGER/STAFF), join user_branches."""
        raise NotImplementedError("TODO: Implement list_branches")

    async def get_branch_by_id(self, db: AsyncSession, branch_id: UUID) -> Optional[Branch]:
        """TODO: SELECT * FROM branches WHERE id = :branch_id."""
        raise NotImplementedError("TODO: Implement get_branch_by_id")
