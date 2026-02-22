# Async HTTP Client

A robust, asynchronous HTTP client library for Python, built on top of `aiohttp`. It features a middleware chain, automatic retries with exponential backoff, circuit breaker pattern, and connection pooling.

## Features

- **Async Support**: Fully asynchronous using `asyncio` and `aiohttp`.
- **Middleware Chain**: Flexible "onion-style" middleware architecture for logging, authentication, etc.
- **Resilience**:
  - **Retries**: Automatic retries for transient errors and specific status codes (e.g., 503, 429).
  - **Circuit Breaker**: Prevents cascading failures by temporarily blocking requests to failing services.
- **Connection Pooling**: Efficient connection reuse via `aiohttp`.
- **Type Safety**: Strictly typed with `mypy`.

## Installation

```bash
pip install http-client-py
```
*(Note: This is a sample project, not published on PyPI.)*

## Usage

### Basic Usage

```python
import asyncio
from http_client import AsyncHttpClient

async def main():
    async with AsyncHttpClient(base_url="https://api.example.com") as client:
        response = await client.get("/users/1")
        print(response.status)
        print(await response.json())

if __name__ == "__main__":
    asyncio.run(main())
```

### Configuration

You can configure retry behavior and timeouts per request or globally.

```python
from http_client import AsyncHttpClient, RequestConfig, RetryConfig

async def main():
    # Configure retry strategy
    retry_config = RetryConfig(
        max_retries=5,
        base_delay=0.5,
        retry_codes=frozenset({500, 502, 503})
    )

    config = RequestConfig(timeout=10.0, retry=retry_config)

    async with AsyncHttpClient() as client:
        # Use configuration for a specific request
        await client.post("https://example.com/data", json={"key": "value"}, config=config)
```

### Circuit Breaker

The Circuit Breaker is enabled by default. You can customize its sensitivity.

```python
from http_client import AsyncHttpClient, CircuitBreakerConfig

cb_config = CircuitBreakerConfig(
    failure_threshold=5,
    recovery_timeout=30.0,
    half_open_max_requests=2
)

async with AsyncHttpClient(circuit_breaker_config=cb_config) as client:
    # Requests are protected by the circuit breaker
    pass
```

### Custom Middleware

You can inject custom logic into the request/response lifecycle.

```python
from http_client import AsyncHttpClient, Middleware, RequestContext, NextMiddleware
import logging

class AuthMiddleware:
    def __init__(self, token: str):
        self.token = token

    async def __call__(self, context: RequestContext, next_middleware: NextMiddleware):
        # Add Authorization header
        context.kwargs.setdefault("headers", {})["Authorization"] = f"Bearer {self.token}"
        return await next_middleware(context)

async with AsyncHttpClient(middlewares=[AuthMiddleware("secret_token")]) as client:
    await client.get("https://secure.api.com/resource")
```

## Development

### Requirements
- Python 3.10+
- `aiohttp`

### Setup

```bash
make setup
```

### Testing

```bash
make test
```

### Linting

```bash
make lint
```
