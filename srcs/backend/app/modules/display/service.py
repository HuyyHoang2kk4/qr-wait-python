from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.display.schemas import ScreenTokenResponse, TvDisplayBootstrapDto


class DisplayService:
    """Business logic for Module M8 (Public TV Display)."""

    async def generate_screen_token(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: UUID,
    ) -> ScreenTokenResponse:
        """Generate or rotate 64-char Read-Only ScreenToken for Smart TV Display (FR-034).

        TODO:
        1. Verify branch access (OWNER/MANAGER).
        2. Deactivate previous active tokens for branch_id.
        3. Create ScreenToken(token=generate_secure_token(48), is_active=True) and commit.
        4. Return ScreenTokenResponse(token=..., display_url=f"{settings.PUBLIC_BASE_URL}/display/{token}").
        """
        raise NotImplementedError("TODO: Implement generate_screen_token")

    async def get_tv_bootstrap(
        self, db: AsyncSession, screen_token: str
    ) -> TvDisplayBootstrapDto:
        """Read-only bootstrap payload for SCR-08 TV Display (FR-035).

        TODO:
        1. Validate active ScreenToken -> else 401 ERR_SCREEN_TOKEN_INVALID.
        2. Load Branch, Organization, active Counters with current CALLED/SERVING tickets,
           recent called list, and active Queues with current qr_token + waiting_count.
        3. Return TvDisplayBootstrapDto (read-only).
        """
        raise NotImplementedError("TODO: Implement get_tv_bootstrap")
