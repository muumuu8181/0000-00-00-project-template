import asyncio
import pytest
from rate_limiter import TokenBucketRateLimiter, TokenBucketConfig


@pytest.mark.asyncio
async def test_concurrent_requests() -> None:
    # Capacity 100, refill rate 0. No refill.
    config = TokenBucketConfig(capacity=100, refill_rate=0.0)
    limiter = TokenBucketRateLimiter(config)

    # 100 tasks trying to acquire. All should succeed.
    tasks = [limiter.acquire("concurrent_key") for _ in range(100)]
    results = await asyncio.gather(*tasks)

    assert all(results)

    # Next one should fail
    assert await limiter.acquire("concurrent_key") is False


@pytest.mark.asyncio
async def test_concurrent_requests_high_load() -> None:
    # Capacity 50. 100 requests. Should have 50 True, 50 False.
    config = TokenBucketConfig(capacity=50, refill_rate=0.0)
    limiter = TokenBucketRateLimiter(config)

    tasks = [limiter.acquire("high_load_key") for _ in range(100)]
    results = await asyncio.gather(*tasks)

    success_count = sum(results)
    assert success_count == 50
