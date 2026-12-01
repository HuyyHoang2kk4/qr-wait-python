from dataclasses import dataclass
from typing import Callable, List
from uuid import UUID

from fastapi import Depends, Header
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthenticatedUser:
    """Claims extracted from verified JWT access token."""

    user_id: UUID
    organization_id: UUID | None
    role: str
    issued_at: float


def hash_password(plain_password: str) -> str:
    """Hash plain password using bcrypt (cost factor 10).

    TODO:
    1. Validate password complexity if not already checked by Pydantic.
    2. Return bcrypt.hashpw(plain_password.encode('utf-8'), bcrypt.gensalt(rounds=10)).decode('utf-8').
    """
    raise NotImplementedError("TODO: Implement bcrypt password hashing")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify plain password against stored bcrypt hash.

    TODO:
    1. Return bcrypt.checkpw(plain_password.encode('utf-8'), password_hash.encode('utf-8')).
    """
    raise NotImplementedError("TODO: Implement bcrypt password verification")


def create_access_token(user_id: UUID, organization_id: UUID | None, role: str) -> str:
    """Generate signed JWT access token (TTL = settings.JWT_ACCESS_EXPIRES_MINUTES).

    TODO:
    1. Build payload with sub=str(user_id), org_id, role, iat, exp.
    2. Sign with PyJWT (jwt.encode) using settings.JWT_SECRET and settings.JWT_ALGORITHM.
    """
    raise NotImplementedError("TODO: Implement JWT access token creation")


def create_refresh_token_raw() -> tuple[str, str]:
    """Generate opaque refresh token pair: (raw_token, sha256_token_hash).

    TODO:
    1. Generate secrets.token_urlsafe(48) as raw_token.
    2. Hash with hashlib.sha256 for safe persistence in refresh_tokens table.
    """
    raise NotImplementedError("TODO: Implement refresh token generation")


async def verify_google_id_token(id_token_str: str) -> dict:
    """Verify Google OAuth2 ID Token via google-auth library.

    TODO:
    1. Call google.oauth2.id_token.verify_oauth2_token(..., settings.GOOGLE_CLIENT_ID).
    2. Verify 'email_verified' is True; otherwise raise ERR_INVALID_CREDENTIALS.
    3. Return decoded claims ('email', 'name', 'sub').
    """
    raise NotImplementedError("TODO: Implement Google ID Token verification")


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> AuthenticatedUser:
    """FastAPI dependency validating Bearer JWT and checking jwt_blacklist + user.is_active.

    TODO:
    1. If credentials missing -> raise 401 ERR_INVALID_CREDENTIALS.
    2. Decode JWT with PyJWT; catch ExpiredSignatureError / InvalidTokenError -> 401.
    3. Check cache.jwt_blacklist: if user_id is blacklisted and token iat <= revoked_after -> 401.
    4. Optionally verify user.is_active in DB -> if False raise 403 ERR_ACCOUNT_DISABLED.
    5. Return AuthenticatedUser dataclass.
    """
    raise NotImplementedError("TODO: Implement JWT authentication dependency")


def require_roles(*allowed_roles: str) -> Callable[..., AuthenticatedUser]:
    """Role-based access control dependency factory (OWNER, MANAGER, STAFF, SUPER_ADMIN).

    TODO:
    1. Depend on get_current_user.
    2. If current_user.role not in allowed_roles -> raise 403 ERR_FORBIDDEN.
    3. Return current_user.
    """

    async def _role_checker(
        current_user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        raise NotImplementedError(f"TODO: Enforce roles {allowed_roles}")

    return _role_checker


async def verify_branch_access(
    branch_id: UUID,
    current_user: AuthenticatedUser,
    db: AsyncSession,
) -> None:
    """Verify tenant isolation and branch assignment (FR-003).

    TODO:
    1. Load branch and confirm branch.organization_id == current_user.organization_id.
    2. If role in ('MANAGER', 'STAFF'), confirm (current_user.user_id, branch_id) exists in user_branches.
    3. Raise 403 ERR_FORBIDDEN or 404 ERR_RESOURCE_NOT_FOUND on mismatch.
    """
    raise NotImplementedError("TODO: Implement branch access check")


def extract_device_token(
    x_device_token: str | None = Header(default=None, alias="X-Device-Token"),
) -> str | None:
    """Extract optional X-Device-Token header for public Zero-PII customer endpoints."""
    return x_device_token
