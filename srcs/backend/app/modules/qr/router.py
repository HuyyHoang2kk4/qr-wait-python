from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.schemas import ApiResponse
from app.core.security import AuthenticatedUser, require_roles
from app.modules.qr.poster_service import QrPosterService
from app.modules.qr.schemas import PosterFormat, PosterPaper, RotateQrResponse

router = APIRouter(prefix="/api/v1/queues", tags=["M4 - QR Studio"])
_service = QrPosterService()


@router.post("/{queue_id}/qr/rotate", response_model=ApiResponse[RotateQrResponse])
async def rotate_qr_token(
    queue_id: UUID,
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER", "STAFF")),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[RotateQrResponse]:
    return ApiResponse(data=await _service.rotate_qr_token(db, actor, queue_id))


@router.get("/{queue_id}/qr/poster")
async def download_qr_poster(
    queue_id: UUID,
    format: PosterFormat = Query(default=PosterFormat.PDF),
    paper: PosterPaper = Query(default=PosterPaper.A4),
    accent_color: str = Query(default="#4F46E5", alias="accentColor"),
    actor: AuthenticatedUser = Depends(require_roles("OWNER", "MANAGER")),
    db: AsyncSession = Depends(get_db),
) -> Response:
    content, media_type, filename = await _service.generate_poster_bytes(
        db, actor, queue_id, format, paper, accent_color
    )
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
