import pytest
from unittest.mock import patch
from rate_limiter import SlidingWindowRateLimiter, SlidingWindowConfig


@pytest.mark.asyncio
async def test_sliding_window_initial_limit() -> None:
    config = SlidingWindowConfig(limit=3, window_seconds=1.0)
    limiter = SlidingWindowRateLimiter(config)

    with patch("time.monotonic") as mock_time:
        mock_time.return_value = 0.0

        # Should allow 3 requests
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True

        # 4th request should fail
        assert await limiter.acquire("key1") is False


@pytest.mark.asyncio
async def test_sliding_window_expiration() -> None:
    config = SlidingWindowConfig(limit=2, window_seconds=1.0)
    limiter = SlidingWindowRateLimiter(config)

    with patch("time.monotonic") as mock_time:
        mock_time.return_value = 0.0

        # Consume 2 requests at t=0
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is False

        # Advance time by 1.1s (enough for 2 to expire)
        mock_time.return_value = 1.1

        # Should allow more requests
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is True


@pytest.mark.asyncio
async def test_sliding_window_independent_keys() -> None:
    config = SlidingWindowConfig(limit=1, window_seconds=1.0)
    limiter = SlidingWindowRateLimiter(config)

    assert await limiter.acquire("key1") is True
    assert await limiter.acquire("key1") is False

    # key2 is independent
    assert await limiter.acquire("key2") is True


@pytest.mark.asyncio
async def test_sliding_window_invalid_config() -> None:
    with pytest.raises(ValueError):
        SlidingWindowConfig(limit=0, window_seconds=1.0)
    with pytest.raises(ValueError):
        SlidingWindowConfig(limit=1, window_seconds=-1.0)
