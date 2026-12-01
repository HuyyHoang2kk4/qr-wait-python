import pytest


@pytest.mark.skip(reason="Khung test: bỏ skip khi test với PostgreSQL thật để kiểm tra SKIP LOCKED")
async def test_concurrent_call_next_skip_locked_and_optimistic_version() -> None:
    """Kiểm tra BRL-008: 2 quầy bấm gọi cùng lúc phải nhận 2 vé khác nhau,
    và nếu gửi sai version cũ sẽ báo lỗi 409 ERR_CONCURRENT_CONFLICT.
    """
