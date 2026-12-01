from typing import List, Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.queue.models import Counter, Queue, QueueSession


class QueueRepository:
    """Tầng truy vấn Database cho Hàng chờ (Queue), Phiên làm việc (QueueSession) và Quầy (Counter)."""

    async def list_queues_by_branch(self, db: AsyncSession, branch_id: UUID) -> List[Queue]:
        """Lấy toàn bộ hàng chờ của chi nhánh `branch_id`, sắp xếp theo thời gian tạo tăng dần."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách hàng chờ")

    async def get_queue_by_id(
        self, db: AsyncSession, queue_id: UUID, for_update: bool = False
    ) -> Optional[Queue]:
        """Tìm hàng chờ theo `queue_id`; nếu `for_update=True` thì khóa dòng bằng `.with_for_update()`."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm hàng chờ theo ID")

    async def get_queue_by_qr_token(self, db: AsyncSession, qr_token: str) -> Optional[Queue]:
        """Tìm hàng chờ khớp chính xác với mã `qr_token` hiện hành (BRL-003)."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm hàng chờ theo qr_token")

    async def get_active_session(
        self, db: AsyncSession, queue_id: UUID
    ) -> Optional[QueueSession]:
        """Lấy phiên làm việc đang mở (`status = 'ACTIVE'`) của hàng chờ."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy phiên đang hoạt động")

    async def list_counters_by_branch(self, db: AsyncSession, branch_id: UUID) -> List[Counter]:
        """Lấy danh sách quầy trong chi nhánh kèm các hàng chờ được gắn vào quầy đó."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm lấy danh sách quầy")

    async def get_counter_by_id(self, db: AsyncSession, counter_id: UUID) -> Optional[Counter]:
        """Tìm quầy phục vụ theo `counter_id`."""
        raise NotImplementedError("CHƯA CODE: Cần viết hàm tìm quầy theo ID")
