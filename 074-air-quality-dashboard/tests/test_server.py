from typing import Generator
from unittest.mock import AsyncMock, patch

import pytest

from src.core import SensorData
from src.main import aggregator, init_app


@pytest.fixture(autouse=True)
def reset_aggregator() -> Generator[None, None, None]:
    """Reset the global aggregator before and after each test."""
    aggregator._readings = {}
    yield
    aggregator._readings = {}


@pytest.mark.asyncio
async def test_index_page(aiohttp_client: AsyncMock) -> None:
    # We patch start_background_tasks to prevent simulation from running
    with patch("src.main.start_background_tasks", new_callable=AsyncMock):
        app = await init_app()
        client = await aiohttp_client(app)

        resp = await client.get("/")
        assert resp.status == 200
        text = await resp.text()
        assert "Air Quality Dashboard" in text
        assert "Current Status" in text


@pytest.mark.asyncio
async def test_index_with_data(aiohttp_client: AsyncMock) -> None:
    # We patch start_background_tasks to prevent simulation from running
    with patch("src.main.start_background_tasks", new_callable=AsyncMock):
        # Inject data
        aggregator.add_reading(
            "test_sensor",
            SensorData(
                pm25=50.0,
                co2=2500.0,
                voc=None,
                temperature=20.0,
                humidity=50.0,
            ),
        )

        app = await init_app()
        client = await aiohttp_client(app)

        resp = await client.get("/")
        assert resp.status == 200
        text = await resp.text()

        # Check for alerts
        assert "High PM2.5 levels detected" in text
        assert "Very High CO2 levels" in text
        assert "Unhealthy" in text
