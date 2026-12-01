import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def async_client() -> AsyncClient:
    """Client giả lập gọi API bất đồng bộ để chạy test không cần bật server thật.

    CẦN LÀM: Sau này gắn thêm override Database test (PostgreSQL test hoặc Testcontainer).
    """
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as client:
        yield client
