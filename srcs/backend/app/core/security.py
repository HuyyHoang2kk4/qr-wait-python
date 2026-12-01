from dataclasses import dataclass
from typing import Callable
from uuid import UUID

from fastapi import Depends, Header
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthenticatedUser:
    """Thông tin 'thẻ nhân viên' giải mã từ JWT Access Token sau khi đăng nhập."""

    user_id: UUID
    organization_id: UUID | None
    role: str
    issued_at: float


def hash_password(plain_password: str) -> str:
    """Mã hóa mật khẩu gốc thành chuỗi băm bcrypt (độ khó 10) trước khi lưu Database.

    CẦN LÀM:
    1. Thêm `import bcrypt` ở đầu file.
    2. Mã hóa bằng lệnh:
       hashed = bcrypt.hashpw(plain_password.encode("utf-8"), bcrypt.gensalt(rounds=10))
       return hashed.decode("utf-8")
    """
    raise NotImplementedError("CHƯA CODE: Cần cài đặt hàm mã hóa mật khẩu hash_password")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Kiểm tra mật khẩu người dùng vừa gõ có khớp với chuỗi mã hóa trong Database không.

    CẦN LÀM:
    1. Trả về kết quả của:
       bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))
    """
    raise NotImplementedError("CHƯA CODE: Cần cài đặt hàm kiểm tra mật khẩu verify_password")


def create_access_token(user_id: UUID, organization_id: UUID | None, role: str) -> str:
    """Tạo thẻ đăng nhập JWT Access Token (hạn dùng lấy từ settings.JWT_ACCESS_EXPIRES_MINUTES).

    CẦN LÀM:
    1. Tạo dictionary payload chứa: sub=str(user_id), org_id, role, iat (giờ tạo), exp (giờ hết hạn).
    2. Dùng thư viện PyJWT (`jwt.encode`) ký bằng `settings.JWT_SECRET` và thuật toán `settings.JWT_ALGORITHM`.
    """
    raise NotImplementedError("CHƯA CODE: Cần cài đặt hàm tạo Access Token")


def create_refresh_token_raw() -> tuple[str, str]:
    """Tạo cặp Refresh Token để gia hạn đăng nhập: (chuỗi_gửi_client, chuỗi_hash_lưu_DB).

    CẦN LÀM:
    1. Tạo chuỗi ngẫu nhiên bằng `secrets.token_urlsafe(48)` làm chuỗi gốc gửi về trình duyệt.
    2. Băm chuỗi đó bằng `hashlib.sha256(...).hexdigest()` để lưu an toàn vào bảng `refresh_tokens`.
    """
    raise NotImplementedError("CHƯA CODE: Cần cài đặt hàm tạo Refresh Token")


async def verify_google_id_token(id_token_str: str) -> dict:
    """Xác thực mã đăng nhập Google (Google OAuth2 ID Token) với máy chủ Google.

    CẦN LÀM:
    1. Gọi `google.oauth2.id_token.verify_oauth2_token(...)` kèm `settings.GOOGLE_CLIENT_ID`.
    2. Kiểm tra `email_verified == True`; nếu sai ném lỗi 401 ERR_INVALID_CREDENTIALS.
    3. Trả về thông tin đã giải mã gồm ('email', 'name', 'sub').
    """
    raise NotImplementedError("CHƯA CODE: Cần cài đặt hàm xác thực Google ID Token")


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> AuthenticatedUser:
    """Người gác cổng: kiểm tra Bearer JWT, danh sách bị khóa (jwt_blacklist) và trạng thái tài khoản.

    CẦN LÀM:
    1. Nếu không có thẻ (credentials is None) -> ném lỗi 401 ERR_INVALID_CREDENTIALS.
    2. Giải mã JWT bằng PyJWT; nếu hết hạn hoặc sai chữ ký -> ném lỗi 401 ERR_INVALID_CREDENTIALS.
    3. Kiểm tra `cache.jwt_blacklist`: nếu user_id đang bị khóa và giờ cấp thẻ <= giờ khóa -> ném lỗi 401.
    4. Kiểm tra `user.is_active` trong Database -> nếu False ném lỗi 403 ERR_ACCOUNT_DISABLED.
    5. Trả về đối tượng `AuthenticatedUser`.
    """
    raise NotImplementedError("CHƯA CODE: Cần cài đặt hàm xác thực người dùng get_current_user")


def require_roles(*allowed_roles: str) -> Callable[..., AuthenticatedUser]:
    """Kiểm tra chức vụ được phép gọi API (OWNER, MANAGER, STAFF, SUPER_ADMIN).

    CẦN LÀM:
    1. Nhận `current_user` từ hàm `get_current_user`.
    2. Nếu `current_user.role` không nằm trong `allowed_roles` -> ném lỗi 403 ERR_FORBIDDEN.
    3. Trả về `current_user`.
    """

    async def _role_checker(
        current_user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        raise NotImplementedError(f"CHƯA CODE: Cần kiểm tra quyền {allowed_roles}")

    return _role_checker


async def verify_branch_access(
    branch_id: UUID,
    current_user: AuthenticatedUser,
    db: AsyncSession,
) -> None:
    """Kiểm tra nhân viên/quản lý có thuộc đúng công ty và đúng chi nhánh được phân công không (FR-003).

    CẦN LÀM:
    1. Tìm chi nhánh theo `branch_id` (nếu không thấy -> 404 ERR_RESOURCE_NOT_FOUND).
    2. Kiểm tra `branch.organization_id == current_user.organization_id` (khác công ty -> 403 ERR_FORBIDDEN).
    3. Nếu role là 'MANAGER' hoặc 'STAFF', kiểm tra cặp (user_id, branch_id) có trong bảng `user_branches` không.
    4. Nếu không khớp -> ném lỗi 403 ERR_FORBIDDEN.
    """
    raise NotImplementedError("CHƯA CODE: Cần cài đặt kiểm tra quyền truy cập chi nhánh")


def extract_device_token(
    x_device_token: str | None = Header(default=None, alias="X-Device-Token"),
) -> str | None:
    """Lấy mã định danh thiết bị (X-Device-Token) từ header để nhận biết khách hàng không cần đăng nhập."""
    return x_device_token
