from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser
from app.modules.iam.schemas import (
    AuthTokenResponse,
    CreateUserRequest,
    GoogleAuthRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    UpdateUserStatusRequest,
    UserSummaryDto,
)


class IamService:
    """Xử lý nghiệp vụ Module M1 (Đăng ký, Đăng nhập, Quản lý nhân sự)."""

    async def register_organization(
        self, db: AsyncSession, req: RegisterRequest
    ) -> AuthTokenResponse:
        """Đăng ký công ty/quán mới kèm tài khoản Chủ quán (OWNER) (FR-001).

        CẦN LÀM:
        1. Kiểm tra mật khẩu có ít nhất 1 chữ cái và 1 chữ số (SRS 13.1), nếu thiếu -> 400 ERR_INVALID_INPUT.
        2. Kiểm tra email đã tồn tại chưa -> nếu trùng ném lỗi 409 ERR_DUPLICATE_RESOURCE.
        3. Tạo bản ghi `Organization` (múi giờ mặc định 'Asia/Ho_Chi_Minh') và `User` (role='OWNER', mật khẩu mã hóa bcrypt).
        4. Tạo JWT Access Token (1 giờ) + Refresh Token (30 ngày) và lưu bản băm vào bảng `refresh_tokens`.
        5. Gọi `await db.commit()` rồi trả về `AuthTokenResponse`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ đăng ký tổ chức")

    async def login(self, db: AsyncSession, req: LoginRequest) -> AuthTokenResponse:
        """Đăng nhập bằng Email/Mật khẩu + Chống dò mật khẩu quá 5 lần (FR-002).

        CẦN LÀM:
        1. Kiểm tra `cache.login_attempts[email.lower()]`: nếu >= 5 lần -> ném lỗi 429 ERR_TOO_MANY_LOGIN_ATTEMPTS.
        2. Tìm User theo email và kiểm tra mật khẩu bằng `verify_password(...)`:
           nếu sai -> tăng bộ đếm trong `login_attempts` và ném 401 ERR_INVALID_CREDENTIALS.
        3. Kiểm tra `user.is_active == True` -> nếu bị khóa ném 403 ERR_ACCOUNT_DISABLED.
        4. Xóa bộ đếm sai mật khẩu, tạo cặp Access + Refresh Token, lưu DB, `await db.commit()` và trả kết quả.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ đăng nhập")

    async def login_google(
        self, db: AsyncSession, req: GoogleAuthRequest
    ) -> AuthTokenResponse:
        """Đăng nhập hoặc tự động tạo quán mới qua Google SSO (FR-001 / FR-002).

        CẦN LÀM:
        1. Xác thực `req.id_token` qua hàm `verify_google_id_token`.
        2. Tìm user theo email; nếu chưa từng có tài khoản thì tạo luôn Organization + User (role='OWNER').
        3. Nếu tài khoản đã tồn tại nhưng `is_active == False` -> ném lỗi 403 ERR_ACCOUNT_DISABLED.
        4. Tạo Access + Refresh Token, lưu DB, `await db.commit()` và trả kết quả.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ đăng nhập Google")

    async def refresh_access_token(
        self, db: AsyncSession, req: RefreshTokenRequest
    ) -> AuthTokenResponse:
        """Đổi Refresh Token lấy thẻ Access Token mới (FR-002).

        CẦN LÀM:
        1. Băm `req.refresh_token` bằng SHA-256 và tìm trong bảng `refresh_tokens`.
        2. Kiểm tra token còn tồn tại, chưa hết hạn và `user.is_active == True`.
        3. Xóa token cũ (xoay vòng bảo mật), tạo cặp Access + Refresh Token mới, `await db.commit()` và trả kết quả.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ gia hạn token")

    async def logout(
        self, db: AsyncSession, actor: AuthenticatedUser, req: RefreshTokenRequest
    ) -> None:
        """Đăng xuất: xóa Refresh Token hiện tại khỏi Database (FR-002).

        CẦN LÀM:
        1. Xóa bản ghi `refresh_tokens` khớp với token gửi lên và `actor.user_id`, sau đó `await db.commit()`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ đăng xuất")

    async def list_users(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: Optional[UUID] = None,
    ) -> List[UserSummaryDto]:
        """Lấy danh sách nhân viên/quản lý trong cùng công ty (FR-003).

        CẦN LÀM:
        1. Nếu có truyền `branch_id`, kiểm tra quyền truy cập chi nhánh.
        2. Trả về danh sách `UserSummaryDto` kèm danh sách `branch_ids` được phân công.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ lấy danh sách nhân sự")

    async def create_user(
        self, db: AsyncSession, actor: AuthenticatedUser, req: CreateUserRequest
    ) -> UserSummaryDto:
        """Tạo trực tiếp tài khoản Quản lý / Nhân viên và gán vào các chi nhánh (FR-003).

        CẦN LÀM:
        1. OWNER được tạo MANAGER/STAFF; MANAGER chỉ được tạo STAFF cho đúng chi nhánh mình quản lý.
        2. Kiểm tra email chưa tồn tại -> nếu trùng ném 409 ERR_DUPLICATE_RESOURCE.
        3. Tạo `User` + các dòng liên kết `UserBranch`, gọi `await db.commit()` và trả về `UserSummaryDto`.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ tạo nhân viên")

    async def update_user_status(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        target_user_id: UUID,
        req: UpdateUserStatusRequest,
    ) -> UserSummaryDto:
        """Khóa hoặc mở khóa tài khoản nhân viên tức thì (FR-004).

        CẦN LÀM:
        1. Tìm nhân viên trong cùng công ty; không cho phép tự khóa chính mình hoặc khóa cấp cao hơn.
        2. Cập nhật `is_active = req.is_active`.
        3. Nếu khóa (`req.is_active == False`):
           - Xóa toàn bộ `refresh_tokens` của nhân viên đó.
           - Ghi `target_user_id` vào `cache.jwt_blacklist[str(target_user_id)] = now_epoch` để chặn ngay mọi request.
        4. Gọi `await db.commit()`.
        5. SAU KHI COMMIT: Bắn sự kiện `STAFF_USER_REVOKED` lên kênh `/topic/staff/{branchId}` để đá màn hình Staff ra.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết nghiệp vụ khóa/mở tài khoản nhân viên")
