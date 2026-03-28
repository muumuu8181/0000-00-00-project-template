import logging
from datetime import datetime
from typing import Any
from unittest.mock import AsyncMock, patch

import pytest

from src.main import run
from src.models import SleepData


@pytest.fixture
def mock_load_config() -> Any:
    with patch("src.main.load_config") as mock:
        mock.return_value = {
            "HA_URL": "http://ha.local:8123",
            "HA_TOKEN": "token123",
            "SLEEP_PROVIDER_TOKEN": "sleep_token",
        }
        yield mock


@pytest.fixture
def mock_ha_client() -> Any:
    with patch("src.main.HomeAssistantClient") as mock_cls:
        instance = AsyncMock()
        instance.check_api.return_value = True
        mock_cls.return_value = instance
        yield instance


@pytest.fixture
def mock_sleep_provider() -> Any:
    with patch("src.main.MockSleepProvider") as mock_cls:
        instance = AsyncMock()
        # Mock default return
        instance.fetch_latest_sleep_data.return_value = SleepData(
            score=70,
            end_time=datetime.now(),
            deep_sleep_duration=3600,
            rem_sleep_duration=3600,
            light_sleep_duration=3600,
        )
        mock_cls.return_value = instance
        yield instance


@pytest.mark.asyncio
async def test_run_success(
    mock_load_config: Any, mock_ha_client: Any, mock_sleep_provider: Any
) -> None:
    await run()

    # Verify HA check
    mock_ha_client.check_api.assert_called_once()

    # Verify fetch sleep data
    mock_sleep_provider.fetch_latest_sleep_data.assert_called_once()

    # Verify HA actions were called
    assert mock_ha_client.call_service.call_count >= 1
    # Check specifically for scene activation (score 70 -> scene.morning_normal)
    mock_ha_client.call_service.assert_any_call(
        "scene", "turn_on", {"entity_id": "scene.morning_normal"}
    )


@pytest.mark.asyncio
async def test_run_ha_failure(
    mock_load_config: Any, mock_ha_client: Any, mock_sleep_provider: Any
) -> None:
    mock_ha_client.check_api.return_value = False

    await run()

    mock_ha_client.check_api.assert_called_once()
    mock_sleep_provider.fetch_latest_sleep_data.assert_not_called()


@pytest.mark.asyncio
async def test_run_no_sleep_data(
    mock_load_config: Any, mock_ha_client: Any, mock_sleep_provider: Any
) -> None:
    mock_sleep_provider.fetch_latest_sleep_data.return_value = None

    await run()

    mock_sleep_provider.fetch_latest_sleep_data.assert_called_once()
    mock_ha_client.call_service.assert_not_called()


@pytest.mark.asyncio
async def test_run_exception_handling(
    mock_load_config: Any, mock_ha_client: Any, caplog: Any
) -> None:
    mock_ha_client.check_api.side_effect = Exception("Network Error")

    with caplog.at_level(logging.ERROR):
        await run()

    assert "An error occurred" in caplog.text
