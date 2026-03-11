import asyncio

import pytest
from aiohttp import web

from http_client.client import AsyncHttpClient
from http_client.exceptions import (
    CircuitBreakerOpenError,
    TimeoutError,
)
from http_client.types import CircuitBreakerConfig, RequestConfig, RetryConfig


@pytest.mark.asyncio
async def test_client_get_success(aiohttp_server):
    async def handler(request):
        return web.Response(text="Hello, World!")

    app = web.Application()
    app.router.add_get("/", handler)
    server = await aiohttp_server(app)

    async with AsyncHttpClient(base_url=str(server.make_url("/"))) as client:
        response = await client.get("/")
        assert response.status == 200
        text = await response.text()
        assert text == "Hello, World!"


@pytest.mark.asyncio
async def test_client_timeout(aiohttp_server):
    async def handler(request):
        await asyncio.sleep(0.5)
        return web.Response(text="Delayed")

    app = web.Application()
    app.router.add_get("/delay", handler)
    server = await aiohttp_server(app)

    # Configure short timeout
    config = RequestConfig(timeout=0.1)

    async with AsyncHttpClient(base_url=str(server.make_url("/"))) as client:
        with pytest.raises(TimeoutError):
            await client.get("/delay", config=config)


@pytest.mark.asyncio
async def test_client_retry_logic(aiohttp_server):
    # Fail 2 times then succeed
    fail_count = 0

    async def handler(request):
        nonlocal fail_count
        if fail_count < 2:
            fail_count += 1
            return web.Response(status=500)
        return web.Response(text="Success")

    app = web.Application()
    app.router.add_get("/retry", handler)
    server = await aiohttp_server(app)

    retry_config = RetryConfig(
        max_retries=3, base_delay=0.01, retry_codes=frozenset({500})
    )
    config = RequestConfig(retry=retry_config)

    async with AsyncHttpClient(base_url=str(server.make_url("/"))) as client:
        response = await client.get("/retry", config=config)
        assert response.status == 200
        assert await response.text() == "Success"
        assert fail_count == 2


@pytest.mark.asyncio
async def test_client_circuit_breaker(aiohttp_server):
    # Fail enough times to open CB
    async def handler(request):
        return web.Response(status=500)

    app = web.Application()
    app.router.add_get("/fail", handler)
    server = await aiohttp_server(app)

    # Threshold=2.
    cb_config = CircuitBreakerConfig(failure_threshold=2, recovery_timeout=10)

    # Disable retry to fail fast and trigger CB directly via requests
    retry_config = RetryConfig(max_retries=0)
    config = RequestConfig(retry=retry_config)

    async with AsyncHttpClient(
        base_url=str(server.make_url("/")), circuit_breaker_config=cb_config
    ) as client:
        # 1. Failure 1
        response = await client.get("/fail", config=config)
        assert response.status == 500

        # 2. Failure 2 -> Opens CB (after this call records failure)
        response = await client.get("/fail", config=config)
        assert response.status == 500

        # 3. Next request should be blocked by CB
        with pytest.raises(CircuitBreakerOpenError):
            await client.get("/fail", config=config)


@pytest.mark.asyncio
async def test_client_methods(aiohttp_server):
    async def handler(request):
        return web.Response(text=request.method)

    app = web.Application()
    app.router.add_post("/echo", handler)
    app.router.add_put("/echo", handler)
    app.router.add_delete("/echo", handler)
    server = await aiohttp_server(app)

    async with AsyncHttpClient(base_url=str(server.make_url("/"))) as client:
        assert (await (await client.post("/echo")).text()) == "POST"
        assert (await (await client.put("/echo")).text()) == "PUT"
        assert (await (await client.delete("/echo")).text()) == "DELETE"


@pytest.mark.asyncio
async def test_client_max_retries_exceeded(aiohttp_server):
    async def handler(request):
        return web.Response(status=500)

    app = web.Application()
    app.router.add_get("/fail", handler)
    server = await aiohttp_server(app)

    retry_config = RetryConfig(
        max_retries=2, base_delay=0.01, retry_codes=frozenset({500})
    )
    config = RequestConfig(retry=retry_config)

    async with AsyncHttpClient(base_url=str(server.make_url("/"))) as client:
        # Should return the 500 response after retries exhausted
        response = await client.get("/fail", config=config)
        assert response.status == 500
