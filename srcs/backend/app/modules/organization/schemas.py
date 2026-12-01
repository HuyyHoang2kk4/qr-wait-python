from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import Field

from app.core.schemas import CamelModel


class OrganizationDto(CamelModel):
    id: UUID
    name: str
    logo_url: Optional[str] = None
    timezone: str
    is_active: bool
    created_at: datetime


class UpdateOrganizationRequest(CamelModel):
    name: str = Field(min_length=2, max_length=100)
    timezone: str = Field(min_length=2, max_length=50)


class LogoUploadResponse(CamelModel):
    logo_url: str


class BranchDto(CamelModel):
    id: UUID
    organization_id: UUID
    name: str
    address: str
    latitude: float
    longitude: float
    is_geo_enabled: bool
    gps_radius_meters: int
    tts_enabled: bool
    is_active: bool
    created_at: datetime


class CreateBranchRequest(CamelModel):
    name: str = Field(min_length=2, max_length=100)
    address: str = Field(min_length=2, max_length=255)
    latitude: float = Field(ge=-90.0, le=90.0)
    longitude: float = Field(ge=-180.0, le=180.0)


class UpdateBranchRequest(CreateBranchRequest):
    pass


class UpdateBranchGeoRequest(CamelModel):
    is_geo_enabled: bool
    gps_radius_meters: int = Field(ge=30, le=500)


class UpdateBranchTtsRequest(CamelModel):
    tts_enabled: bool


class BranchTtsResponse(CamelModel):
    tts_enabled: bool
