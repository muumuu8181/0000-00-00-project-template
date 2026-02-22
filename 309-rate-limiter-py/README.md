# Async Rate Limiter

Async-compatible rate limiter library implementing Token Bucket, Sliding Window, and Fixed Window algorithms. Configurable per-key limits using dataclasses.

## Features

- **Algorithms**:
  - **Token Bucket**: Smooths out bursts of traffic.
  - **Sliding Window**: Precise rolling window limits.
  - **Fixed Window**: Simple, efficient fixed interval limits.
- **Async**: Built for `asyncio`.
- **Per-Key**: Independent limits for different keys (e.g., user IDs, IP addresses).
- **Configurable**: Easy configuration via dataclasses.
- **Thread-safe**: Designed for concurrent execution within an event loop.

## Installation

```bash
pip install .
```

## Usage

### Token Bucket

```python
import asyncio
from rate_limiter import TokenBucketRateLimiter, TokenBucketConfig

async def main():
    config = TokenBucketConfig(capacity=10, refill_rate=1.0)
    limiter = TokenBucketRateLimiter(config)

    # Request token
    allowed = await limiter.acquire("user_123")
    if allowed:
        print("Request allowed")
    else:
        print("Rate limit exceeded")

asyncio.run(main())
```

### Sliding Window

```python
import asyncio
from rate_limiter import SlidingWindowRateLimiter, SlidingWindowConfig

async def main():
    config = SlidingWindowConfig(limit=100, window_seconds=60)
    limiter = SlidingWindowRateLimiter(config)

    # Check limit
    allowed = await limiter.acquire("user_123")
```

### Fixed Window

```python
import asyncio
from rate_limiter import FixedWindowRateLimiter, FixedWindowConfig

async def main():
    config = FixedWindowConfig(limit=100, window_seconds=60)
    limiter = FixedWindowRateLimiter(config)

    # Check limit
    allowed = await limiter.acquire("user_123")
```

## Development

Install dependencies:

```bash
make install
```

Run tests:

```bash
make test
```

Lint and type check:

```bash
make lint
```
