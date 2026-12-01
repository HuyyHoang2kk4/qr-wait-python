from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.iam.models import RefreshToken, User


class IamRepository:
    """Data access layer for User, UserBranch, and RefreshToken."""

    async def get_user_by_email(self, db: AsyncSession, email: str) -> Optional[User]:
        """TODO: SELECT * FROM users WHERE LOWER(email) = LOWER(:email)."""
        raise NotImplementedError("TODO: Implement get_user_by_email")

    async def get_user_by_id(self, db: AsyncSession, user_id: UUID) -> Optional[User]:
        """TODO: SELECT * FROM users WHERE id = :user_id."""
        raise NotImplementedError("TODO: Implement get_user_by_id")

    async def list_users_by_org(
        self,
        db: AsyncSession,
        organization_id: UUID,
        branch_id: Optional[UUID] = None,
    ) -> List[User]:
        """TODO: Query users by organization_id, optionally filtered by user_branches.branch_id."""
        raise NotImplementedError("TODO: Implement list_users_by_org")

    async def get_refresh_token_by_hash(
        self, db: AsyncSession, token_hash: str
    ) -> Optional[RefreshToken]:
        """TODO: SELECT * FROM refresh_tokens WHERE token_hash = :token_hash."""
        raise NotImplementedError("TODO: Implement get_refresh_token_by_hash")

    async def revoke_all_user_refresh_tokens(self, db: AsyncSession, user_id: UUID) -> None:
        """TODO: DELETE FROM refresh_tokens WHERE user_id = :user_id (FR-004)."""
        raise NotImplementedError("TODO: Implement revoke_all_user_refresh_tokens")
