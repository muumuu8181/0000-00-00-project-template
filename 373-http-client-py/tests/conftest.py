import logging

import pytest
from aiohttp import web

# Configure logging for tests
logging.basicConfig(level=logging.DEBUG)


@pytest.fixture
async def server(aiohttp_server):
    """Create a simple aiohttp test server."""

    async def handler(request):
        return web.Response(text="OK")

    app = web.Application()
    app.router.add_get("/", handler)
    return await aiohttp_server(app)
