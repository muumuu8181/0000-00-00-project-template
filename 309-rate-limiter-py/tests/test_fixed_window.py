import pytest
from unittest.mock import patch
from rate_limiter import FixedWindowRateLimiter, FixedWindowConfig


@pytest.mark.asyncio
async def test_fixed_window_initial_limit() -> None:
    config = FixedWindowConfig(limit=3, window_seconds=1.0)
    limiter = FixedWindowRateLimiter(config)

    with patch("time.monotonic") as mock_time:
        mock_time.return_value = 0.0

        # Should allow 3 requests
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True

        # 4th request should fail
        assert await limiter.acquire("key1") is False


@pytest.mark.asyncio
async def test_fixed_window_reset() -> None:
    config = FixedWindowConfig(limit=2, window_seconds=1.0)
    limiter = FixedWindowRateLimiter(config)

    with patch("time.monotonic") as mock_time:
        mock_time.return_value = 0.0

        # Consume 2 requests at t=0
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is False

        # Advance time by 0.5s (still within window)
        mock_time.return_value = 0.5
        assert await limiter.acquire("key1") is False

        # Advance time by 1.1s (total 1.1s, window expired)
        mock_time.return_value = 1.1

        # Should reset count and allow 2 more
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is False


@pytest.mark.asyncio
async def test_fixed_window_independent_keys() -> None:
    config = FixedWindowConfig(limit=1, window_seconds=1.0)
    limiter = FixedWindowRateLimiter(config)

    assert await limiter.acquire("key1") is True
    assert await limiter.acquire("key1") is False

    # key2 is independent
    assert await limiter.acquire("key2") is True


@pytest.mark.asyncio
async def test_fixed_window_invalid_config() -> None:
    with pytest.raises(ValueError):
        FixedWindowConfig(limit=0, window_seconds=1.0)
    with pytest.raises(ValueError):
        FixedWindowConfig(limit=1, window_seconds=-1.0)
