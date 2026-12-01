from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.display.models import ScreenToken


class DisplayRepository:
    """Tầng truy vấn Database cho khóa màn hình TV Display (ScreenToken)."""

    async def get_active_by_token(
        self, db: AsyncSession, token: str
    ) -> Optional[ScreenToken]:
        """Tìm ScreenToken đang còn hiệu lực (`is_active = True`) khớp với `token`."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm ScreenToken đang hoạt động")

    async def deactivate_branch_tokens(self, db: AsyncSession, branch_id: UUID) -> None:
        """Vô hiệu hóa tất cả ScreenToken cũ của chi nhánh khi tạo link TV mới."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm vô hiệu hóa ScreenToken cũ")
