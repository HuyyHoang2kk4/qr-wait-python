import pytest


@pytest.mark.asyncio
async def test_health_endpoint(async_client) -> None:
    """Kiểm tra cổng /health trả về 200 OK."""
    response = await async_client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.skip(reason="Khung test: bỏ skip sau khi code xong PublicTicketService")
async def test_checkin_haversine_gps_and_device_dedup() -> None:
    """Kiểm tra BRL-002 (chặn ngoài bán kính GPS) và BRL-009 (chống 1 thiết bị lấy nhiều vé)."""
