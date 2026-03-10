import pytest
from unittest.mock import patch
from rate_limiter import TokenBucketRateLimiter, TokenBucketConfig


@pytest.mark.asyncio
async def test_token_bucket_initial_capacity() -> None:
    config = TokenBucketConfig(capacity=5, refill_rate=1.0)
    limiter = TokenBucketRateLimiter(config)

    # Should allow 5 requests immediately
    for _ in range(5):
        assert await limiter.acquire("key1") is True

    # 6th request should fail
    assert await limiter.acquire("key1") is False


@pytest.mark.asyncio
async def test_token_bucket_refill() -> None:
    config = TokenBucketConfig(
        capacity=1, refill_rate=10.0
    )  # 10 tokens/sec = 0.1 sec/token
    limiter = TokenBucketRateLimiter(config)

    with patch("time.monotonic") as mock_time:
        mock_time.return_value = 0.0

        # Consume 1 token
        assert await limiter.acquire("key1") is True
        assert await limiter.acquire("key1") is False

        # Advance time by 0.1s (enough for 1 token)
        mock_time.return_value = 0.15
        assert await limiter.acquire("key1") is True


@pytest.mark.asyncio
async def test_token_bucket_independent_keys() -> None:
    config = TokenBucketConfig(capacity=1, refill_rate=1.0)
    limiter = TokenBucketRateLimiter(config)

    assert await limiter.acquire("key1") is True
    assert await limiter.acquire("key1") is False

    # key2 is independent
    assert await limiter.acquire("key2") is True


@pytest.mark.asyncio
async def test_token_bucket_invalid_config() -> None:
    with pytest.raises(ValueError):
        TokenBucketConfig(capacity=0, refill_rate=1.0)
    with pytest.raises(ValueError):
        TokenBucketConfig(capacity=1, refill_rate=-1.0)
