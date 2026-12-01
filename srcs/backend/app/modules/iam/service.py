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
    """Business logic for Module M1 (IAM & Auth)."""

    async def register_organization(
        self, db: AsyncSession, req: RegisterRequest
    ) -> AuthTokenResponse:
        """Register new Organization + OWNER account (FR-001).

        TODO:
        1. Validate password has >= 1 letter and >= 1 digit (SRS 13.1).
        2. Check email uniqueness -> raise 409 ERR_DUPLICATE_RESOURCE if exists.
        3. Create Organization (default timezone 'Asia/Ho_Chi_Minh') and User (role='OWNER', bcrypt hash).
        4. Issue JWT Access Token (1h) + Refresh Token (30d) and persist RefreshToken hash.
        5. Commit transaction and return AuthTokenResponse.
        """
        raise NotImplementedError("TODO: Implement register_organization")

    async def login(self, db: AsyncSession, req: LoginRequest) -> AuthTokenResponse:
        """Authenticate with Email/Password + Brute-Force Protection (FR-002).

        TODO:
        1. Check cache.login_attempts[email.lower()]; if >= 5 -> raise 429 ERR_TOO_MANY_LOGIN_ATTEMPTS.
        2. Load user by email and verify password with bcrypt; on failure increment login_attempts -> 401 ERR_INVALID_CREDENTIALS.
        3. Verify user.is_active is True -> else raise 403 ERR_ACCOUNT_DISABLED.
        4. Clear login_attempts[email], create JWT access + refresh token, save refresh hash, commit & return.
        """
        raise NotImplementedError("TODO: Implement login")

    async def login_google(
        self, db: AsyncSession, req: GoogleAuthRequest
    ) -> AuthTokenResponse:
        """Authenticate or auto-onboard Organization OWNER via Google ID Token (FR-001/FR-002).

        TODO:
        1. Verify req.id_token via google-auth.
        2. Look up user by email; if new user, require/default organization_name and create Organization + OWNER.
        3. If user exists and is_active is False -> raise 403 ERR_ACCOUNT_DISABLED.
        4. Issue Access + Refresh tokens, commit & return.
        """
        raise NotImplementedError("TODO: Implement login_google")

    async def refresh_access_token(
        self, db: AsyncSession, req: RefreshTokenRequest
    ) -> AuthTokenResponse:
        """Rotate Refresh Token and issue fresh Access Token (FR-002).

        TODO:
        1. Hash req.refresh_token with SHA-256 and look up in refresh_tokens.
        2. Verify token exists, not expired, and user.is_active is True.
        3. Delete old refresh_token (rotation), issue new access + refresh pair, commit & return.
        """
        raise NotImplementedError("TODO: Implement refresh_access_token")

    async def logout(
        self, db: AsyncSession, actor: AuthenticatedUser, req: RefreshTokenRequest
    ) -> None:
        """Revoke current Refresh Token (FR-002).

        TODO:
        1. Delete matching refresh_token row for actor.user_id and commit.
        """
        raise NotImplementedError("TODO: Implement logout")

    async def list_users(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: Optional[UUID] = None,
    ) -> List[UserSummaryDto]:
        """List staff/managers within actor's organization (FR-003).

        TODO:
        1. Enforce OWNER or MANAGER role. If branch_id given, verify branch access.
        2. Return UserSummaryDto list including assigned branch_ids.
        """
        raise NotImplementedError("TODO: Implement list_users")

    async def create_user(
        self, db: AsyncSession, actor: AuthenticatedUser, req: CreateUserRequest
    ) -> UserSummaryDto:
        """Create Manager/Staff user and assign branches directly (FR-003).

        TODO:
        1. Enforce OWNER can create MANAGER/STAFF; MANAGER can only create STAFF on assigned branches.
        2. Validate email uniqueness -> 409 ERR_DUPLICATE_RESOURCE.
        3. Create User + UserBranch rows, commit & return UserSummaryDto.
        """
        raise NotImplementedError("TODO: Implement create_user")

    async def update_user_status(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        target_user_id: UUID,
        req: UpdateUserStatusRequest,
    ) -> UserSummaryDto:
        """Enable/Disable staff account with instant JWT blacklist & WebSocket kick (FR-004).

        TODO:
        1. Load target user within actor's organization; forbid disabling self or higher role.
        2. Update is_active = req.is_active.
        3. If req.is_active is False:
           - Delete all refresh_tokens for target_user_id.
           - Record target_user_id in cache.jwt_blacklist[str(target_user_id)] = now_epoch.
        4. Commit DB transaction.
        5. AFTER COMMIT: Broadcast STAFF_USER_REVOKED to /topic/staff/{branchId} for each assigned branch.
        """
        raise NotImplementedError("TODO: Implement update_user_status")
