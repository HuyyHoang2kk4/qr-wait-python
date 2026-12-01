import pytest


@pytest.mark.skip(reason="Khung test: bỏ skip sau khi code xong job No-Show")
async def test_noshow_15min_timeout_auto_cancel() -> None:
    """Kiểm tra BRL-007: Vé NO_SHOW quá 15 phút tự chuyển sang CANCELLED
    và tự động giải phóng device_token để khách lấy lại số mới.
    """
