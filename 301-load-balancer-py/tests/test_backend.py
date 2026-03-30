import pytest
from aiohttp import web
from src.backend import Backend


@pytest.mark.asyncio
async def test_backend_initial_state():
    backend = Backend(url="http://localhost:8000")
    assert backend.url == "http://localhost:8000"
    assert backend.is_healthy is True
    assert backend.active_connections == 0


@pytest.mark.asyncio
async def test_increment_decrement_connections():
    backend = Backend(url="http://localhost:8000")
    backend.increment_connections()
    assert backend.active_connections == 1
    backend.increment_connections()
    assert backend.active_connections == 2
    backend.decrement_connections()
    assert backend.active_connections == 1
    backend.decrement_connections()
    assert backend.active_connections == 0
    backend.decrement_connections()  # Should not go below 0
    assert backend.active_connections == 0


@pytest.mark.asyncio
async def test_check_health_success(aiohttp_server):
    async def handler(request):
        return web.Response(text="OK")

    app = web.Application()
    app.router.add_get("/health", handler)
    server = await aiohttp_server(app)

    # aiohttp_server fixture returns a TestServer which has make_url
    url = str(server.make_url("/"))
    # remove trailing slash if needed, but Backend handles join
    backend = Backend(url=url)
    healthy = await backend.check_health()
    assert healthy is True
    assert backend.is_healthy is True


@pytest.mark.asyncio
async def test_check_health_failure(aiohttp_server):
    async def handler(request):
        return web.Response(status=500)

    app = web.Application()
    app.router.add_get("/health", handler)
    server = await aiohttp_server(app)

    url = str(server.make_url("/"))
    backend = Backend(url=url)
    healthy = await backend.check_health()
    assert healthy is False
    assert backend.is_healthy is False


@pytest.mark.asyncio
async def test_check_health_connection_error():
    # Use a port that is likely closed or non-routable
    backend = Backend(url="http://localhost:1")
    healthy = await backend.check_health(timeout=0.1)
    assert healthy is False
    assert backend.is_healthy is False
