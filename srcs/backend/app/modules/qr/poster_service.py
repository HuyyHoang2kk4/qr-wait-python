from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.qr.schemas import PosterFormat, PosterPaper, RotateQrResponse


class QrPosterService:
    """Business logic for Module M4 (QR Rotation & 300 DPI Poster Export)."""

    async def rotate_qr_token(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
    ) -> RotateQrResponse:
        """Manually rotate Queue qr_token without interrupting active tickets (FR-013, BRL-003).

        TODO:
        1. Lock Queue row (`with_for_update()`) and verify branch access.
        2. Generate new `queue.qr_token = generate_secure_token(32)`.
        3. Commit DB transaction (old QR token immediately returns 410 ERR_QR_CODE_REVOKED).
        4. AFTER COMMIT: Broadcast TV_QR_ROTATED to /topic/branch/{branchId}/tv so TV updates QR live.
        5. Return RotateQrResponse(qr_token=..., qr_url=f"{settings.PUBLIC_BASE_URL}/c/{qr_token}").
        """
        raise NotImplementedError("TODO: Implement rotate_qr_token")

    async def generate_poster_bytes(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        queue_id: UUID,
        fmt: PosterFormat,
        paper: PosterPaper,
        accent_color: str = "#4F46E5",
    ) -> tuple[bytes, str, str]:
        """Generate 300 DPI QR Poster in PDF (ReportLab) or PNG (qrcode + Pillow) (FR-012).

        TODO:
        1. Load Queue, Branch, and Organization; verify branch access.
        2. Build check-in URL `{settings.PUBLIC_BASE_URL}/c/{queue.qr_token}`.
        3. Render crisp QR matrix via `qrcode.QRCode(error_correction=ERROR_CORRECT_H)`.
        4. If fmt == PNG: compose branded poster canvas (A4/A5/DESK at 300 DPI) via Pillow -> bytes.
        5. If fmt == PDF: compose vector PDF via ReportLab with Organization Logo, Branch Name, Queue Prefix -> bytes.
        6. Return (content_bytes, media_type, filename).
        """
        raise NotImplementedError("TODO: Implement generate_poster_bytes")
