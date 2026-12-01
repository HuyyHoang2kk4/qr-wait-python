from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.display.models import ScreenToken


class DisplayRepository:
    """Data access layer for ScreenToken."""

    async def get_active_by_token(
        self, db: AsyncSession, token: str
    ) -> Optional[ScreenToken]:
        """TODO: SELECT * FROM screen_tokens WHERE token = :token AND is_active = TRUE."""
        raise NotImplementedError("TODO: Implement get_active_by_token")

    async def deactivate_branch_tokens(self, db: AsyncSession, branch_id: UUID) -> None:
        """TODO: UPDATE screen_tokens SET is_active = FALSE WHERE branch_id = :branch_id."""
        raise NotImplementedError("TODO: Implement deactivate_branch_tokens")
