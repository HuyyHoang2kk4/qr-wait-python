from collections.abc import AsyncGenerator
from datetime import date
from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser


class CsvExportService:
    """Xuất báo cáo CSV dạng stream (không ngốn RAM) chuẩn UTF-8 BOM cho Excel (FR-040, NFR-010)."""

    async def stream_tickets_csv(
        self,
        db: AsyncSession,
        actor: AuthenticatedUser,
        branch_id: Optional[UUID],
        queue_id: Optional[UUID],
        from_date: date,
        to_date: date,
    ) -> AsyncGenerator[bytes, None]:
        """Hàm phát từng khúc dữ liệu CSV kèm 3 byte UTF-8 BOM để Excel đọc đúng tiếng Việt.

        CẦN LÀM:
        1. Kiểm tra khoảng ngày `(to_date - from_date).days <= 90` (quá -> 400 ERR_INVALID_INPUT).
        2. Kiểm tra quyền chi nhánh/tổ chức.
        3. Phát ngay 3 byte đầu tiên UTF-8 BOM: `yield b"\\xef\\xbb\\xbf"`.
        4. Ghi dòng tiêu đề cột bằng `csv.writer` vào `io.StringIO`.
        5. Đọc dữ liệu theo từng lô 500 dòng (phân trang theo `(created_at, id)`)
           để giữ RAM dưới 150MB ngay cả khi xuất 50.000 dòng.
        6. Mã hóa UTF-8 và `yield` từng lô ra cho trình duyệt tải xuống.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm xuất CSV streaming")
        yield b""  # pragma: no cover (giữ đúng kiểu AsyncGenerator cho Python)
