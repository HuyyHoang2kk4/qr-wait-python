from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import AuthenticatedUser, require_roles
from app.modules.display.schemas import ScreenTokenResponse, TvDisplayBootstrapDto
from app.modules.display.service import DisplayService

router = APIRouter(prefix="/api/v1", tags=["M8 - TV Display"])
_service = DisplayService()


@router.post(
    "/branches/{branch_id}/screen-tokens",
    response_model=ApiResponse[ScreenTokenResponse],
    status_code=status.HTTP_201_CREATED,
)
async def create_screen_token(
    branch_id: UUID,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[ScreenTokenResponse]:
    return ApiResponse(data=await _service.generate_screen_token(db, actor, branch_id))


@router.get(
    "/public/display/{screen_token}",
    response_model=ApiResponse[TvDisplayBootstrapDto],
)
async def get_tv_display_bootstrap(
    screen_token: str,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[TvDisplayBootstrapDto]:
    return ApiResponse(data=await _service.get_tv_bootstrap(db, screen_token))
