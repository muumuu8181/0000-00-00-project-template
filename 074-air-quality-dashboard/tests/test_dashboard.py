import pytest
from src.dashboard.app import make_app


@pytest.mark.asyncio
async def test_dashboard_index(aiohttp_client):
    app = make_app()
    client = await aiohttp_client(app)

    resp = await client.get("/")
    assert resp.status == 200
    text = await resp.text()
    assert "Air Quality Dashboard" in text
    assert "Current Readings" in text
