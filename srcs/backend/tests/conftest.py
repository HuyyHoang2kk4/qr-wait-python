import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def async_client() -> AsyncClient:
    """Async HTTPX test client against FastAPI ASGI app.

    TODO: Wire PostgreSQL Testcontainer / test database session override for integration tests.
    """
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as client:
        yield client
