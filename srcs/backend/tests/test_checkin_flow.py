import pytest


@pytest.mark.asyncio
async def test_health_endpoint(async_client) -> None:
    response = await async_client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.skip(reason="Skeleton: implement after PublicTicketService is completed")
async def test_checkin_haversine_gps_and_device_dedup() -> None:
    """Verify BRL-002 (GPS radius check) and BRL-009 (device_token active ticket redirect)."""
