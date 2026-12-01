from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import EmailStr, Field

from app.core.schemas import CamelModel
from app.modules.iam.models import UserRole


class RegisterRequest(CamelModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=100)
    display_name: str = Field(min_length=2, max_length=100)
    organization_name: str = Field(min_length=2, max_length=100)


class LoginRequest(CamelModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=100)


class GoogleAuthRequest(CamelModel):
    id_token: str = Field(min_length=10)
    organization_name: Optional[str] = Field(default=None, max_length=100)


class RefreshTokenRequest(CamelModel):
    refresh_token: str = Field(min_length=10)


class UserSummaryDto(CamelModel):
    id: UUID
    organization_id: Optional[UUID] = None
    display_name: str
    email: EmailStr
    role: UserRole
    is_active: bool
    branch_ids: List[UUID] = Field(default_factory=list)
    created_at: datetime


class AuthTokenResponse(CamelModel):
    access_token: str
    refresh_token: str
    user: Optional[UserSummaryDto] = None


class CreateUserRequest(CamelModel):
    display_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=100)
    role: UserRole
    branch_ids: List[UUID] = Field(default_factory=list)


class UpdateUserStatusRequest(CamelModel):
    is_active: bool
