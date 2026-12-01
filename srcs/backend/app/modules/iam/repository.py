from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.iam.models import RefreshToken, User


class IamRepository:
    """Tầng truy vấn Database cho Tài khoản (User), Phân công Chi nhánh (UserBranch) và RefreshToken."""

    async def get_user_by_email(self, db: AsyncSession, email: str) -> Optional[User]:
        """Tìm 1 tài khoản theo email (không phân biệt chữ hoa/thường).

        CẦN LÀM:
        1. Viết câu truy vấn: `select(User).where(func.lower(User.email) == email.lower())`
        2. Chạy `result = await db.execute(stmt)` và trả về `result.scalar_one_or_none()`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm user theo email")

    async def get_user_by_id(self, db: AsyncSession, user_id: UUID) -> Optional[User]:
        """Tìm 1 tài khoản theo `user_id`.

        CẦN LÀM:
        1. Chạy `select(User).where(User.id == user_id)` và trả về `scalar_one_or_none()`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm user theo ID")

    async def list_users_by_org(
        self,
        db: AsyncSession,
        organization_id: UUID,
        branch_id: Optional[UUID] = None,
    ) -> List[User]:
        """Lấy danh sách nhân sự thuộc công ty; nếu có `branch_id` thì lọc thêm theo bảng `user_branches`."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách nhân sự")

    async def get_refresh_token_by_hash(
        self, db: AsyncSession, token_hash: str
    ) -> Optional[RefreshToken]:
        """Tìm bản ghi Refresh Token trong DB theo mã băm SHA-256."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm refresh token")

    async def revoke_all_user_refresh_tokens(self, db: AsyncSession, user_id: UUID) -> None:
        """Xóa sạch toàn bộ Refresh Token của nhân viên để đá văng phiên đăng nhập khi khóa tài khoản (FR-004)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm thu hồi toàn bộ refresh token")
