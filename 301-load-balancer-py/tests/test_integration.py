import pytest
import asyncio
from aiohttp import web
from src.proxy import create_app
from src.config import LoadBalancerConfig, BackendConfig


@pytest.fixture
def config_factory():
    def _create(backends):
        return LoadBalancerConfig(
            algorithm="round_robin",
            port=0,
            health_check_interval=0.1,
            health_check_path="/health",
            backends=[BackendConfig(url=str(b)) for b in backends],
        )

    return _create


async def wait_for_healthy(balancer, count=1, timeout=5.0):
    start = asyncio.get_running_loop().time()
    while True:
        healthy = [b for b in balancer.backends if b.is_healthy]
        if len(healthy) == count:
            return
        if asyncio.get_running_loop().time() - start > timeout:
            status = [(b.url, b.is_healthy) for b in balancer.backends]
            raise TimeoutError(
                f"Timed out waiting for {count} healthy backends. Current: {len(healthy)}. Status: {status}"
            )
        await asyncio.sleep(0.1)


async def simple_ok(request):
    return web.Response(text="OK")


@pytest.mark.asyncio
async def test_proxy_single_backend(aiohttp_server, aiohttp_client, config_factory):
    async def handler(request):
        return web.Response(text="Backend 1")

    app = web.Application()
    app.router.add_get("/", handler)
    app.router.add_get("/health", simple_ok)
    server = await aiohttp_server(app)

    config = config_factory([server.make_url("/")])
    lb_app = create_app(config)
    client = await aiohttp_client(lb_app)

    await wait_for_healthy(lb_app["balancer"], count=1)

    resp = await client.get("/")
    assert resp.status == 200
    assert await resp.text() == "Backend 1"


@pytest.mark.asyncio
async def test_proxy_round_robin(aiohttp_server, aiohttp_client, config_factory):
    async def h1(r):
        return web.Response(text="B1")

    app1 = web.Application()
    app1.router.add_get("/", h1)
    app1.router.add_get("/health", simple_ok)
    s1 = await aiohttp_server(app1)

    async def h2(r):
        return web.Response(text="B2")

    app2 = web.Application()
    app2.router.add_get("/", h2)
    app2.router.add_get("/health", simple_ok)
    s2 = await aiohttp_server(app2)

    config = config_factory([s1.make_url("/"), s2.make_url("/")])
    lb_app = create_app(config)
    client = await aiohttp_client(lb_app)

    await wait_for_healthy(lb_app["balancer"], count=2)

    results = []
    for _ in range(4):
        resp = await client.get("/")
        results.append(await resp.text())

    assert "B1" in results
    assert "B2" in results
    assert len(set(results)) == 2


@pytest.mark.asyncio
async def test_failover(aiohttp_server, aiohttp_client, config_factory):
    # Healthy
    async def h1(r):
        return web.Response(text="B1")

    app1 = web.Application()
    app1.router.add_get("/", h1)
    app1.router.add_get("/health", simple_ok)
    s1 = await aiohttp_server(app1)

    # Unhealthy
    async def h2(r):
        return web.Response(text="B2")

    async def h2_health(r):
        return web.Response(status=500)

    app2 = web.Application()
    app2.router.add_get("/", h2)
    app2.router.add_get("/health", h2_health)
    s2 = await aiohttp_server(app2)

    config = config_factory([s1.make_url("/"), s2.make_url("/")])
    lb_app = create_app(config)
    client = await aiohttp_client(lb_app)

    # Wait for B2 to be marked unhealthy.
    await wait_for_healthy(lb_app["balancer"], count=1)

    resp = await client.get("/")
    assert await resp.text() == "B1"

    resp = await client.get("/")
    assert await resp.text() == "B1"


@pytest.mark.asyncio
async def test_proxy_headers_forwarding(aiohttp_server, aiohttp_client, config_factory):
    async def handler(request):
        # Echo a header from request to response
        client_header = request.headers.get("X-Client-Request", "missing")
        return web.Response(
            text="OK", headers={"X-Backend-Response": "foo", "X-Echo": client_header}
        )

    app = web.Application()
    app.router.add_get("/", handler)
    app.router.add_get("/health", simple_ok)
    server = await aiohttp_server(app)

    config = config_factory([server.make_url("/")])
    lb_app = create_app(config)
    client = await aiohttp_client(lb_app)

    await wait_for_healthy(lb_app["balancer"], count=1)

    resp = await client.get("/", headers={"X-Client-Request": "bar"})
    assert resp.status == 200
    assert resp.headers["X-Backend-Response"] == "foo"
    assert resp.headers["X-Echo"] == "bar"
