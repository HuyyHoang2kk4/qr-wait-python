from datetime import datetime, timezone
from typing import Any, Dict, Optional

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.orm.exc import StaleDataError

from app.core.error_codes import ErrorCode


class BusinessException(Exception):
    """Lỗi nghiệp vụ chuẩn của hệ thống (tự động chuyển thành JSON báo lỗi theo SRS Mục 13.2)."""

    def __init__(
        self,
        error_code: ErrorCode,
        message: str,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        self.error_code = error_code
        self.message = message
        self.status_code = status_code
        self.details = details or {}
        super().__init__(message)


def _error_response(
    status_code: int,
    error_code: ErrorCode,
    message: str,
    details: Optional[Dict[str, Any]] = None,
) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "errorCode": error_code.value,
            "message": message,
            "details": details or {},
            "timestamp": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        },
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Đăng ký bộ bắt lỗi tập trung cho: Lỗi nghiệp vụ, Lỗi dữ liệu đầu vào, và Lỗi xung đột đồng thời."""

    @app.exception_handler(BusinessException)
    async def business_exception_handler(_: Request, exc: BusinessException) -> JSONResponse:
        return _error_response(exc.status_code, exc.error_code, exc.message, exc.details)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        return _error_response(
            status.HTTP_400_BAD_REQUEST,
            ErrorCode.ERR_INVALID_INPUT,
            "Dữ liệu đầu vào không hợp lệ.",
            {"errors": exc.errors()},
        )

    @app.exception_handler(StaleDataError)
    async def optimistic_lock_handler(_: Request, __: StaleDataError) -> JSONResponse:
        # BRL-008: Khi 2 thao tác đụng nhau (sai cột version) -> trả về 409 ERR_CONCURRENT_CONFLICT
        return _error_response(
            status.HTTP_409_CONFLICT,
            ErrorCode.ERR_CONCURRENT_CONFLICT,
            "Thao tác đã được xử lý trước đó. Đang đồng bộ lại trạng thái...",
        )
