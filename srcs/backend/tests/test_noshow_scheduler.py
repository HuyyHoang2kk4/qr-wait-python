import pytest


@pytest.mark.skip(reason="Skeleton: implement after No-Show scheduler logic is completed")
async def test_noshow_15min_timeout_auto_cancel() -> None:
    """Verify BRL-007: NO_SHOW tickets past cancel_scheduled_at transition to CANCELLED
    and release device_token via partial unique index.
    """
