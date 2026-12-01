from datetime import datetime, timezone
from typing import Any, Dict, Generic, List, Optional, TypeVar

from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


def to_camel(string: str) -> str:
    parts = string.split("_")
    return parts[0] + "".join(word.capitalize() for word in parts[1:])


class CamelModel(BaseModel):
    """Lớp khuôn mẫu dữ liệu chuẩn: tự động đổi tên biến snake_case (Python) sang camelCase (JSON)."""

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class ApiResponse(CamelModel, Generic[T]):
    """Vỏ bọc JSON chuẩn cho mọi API trả về thành công (Thiết kế chi tiết Mục 3.1)."""

    success: bool = True
    data: T
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ApiErrorResponse(CamelModel):
    """Vỏ bọc JSON chuẩn cho mọi API trả về lỗi (SRS Mục 13.2)."""

    success: bool = False
    error_code: str
    message: str
    details: Dict[str, Any] = Field(default_factory=dict)
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PageResponse(CamelModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    size: int
    total_pages: Optional[int] = None
