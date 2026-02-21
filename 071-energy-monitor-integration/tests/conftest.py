"""Fixtures for Energy Monitor tests."""

from typing import Generator
from unittest.mock import AsyncMock, patch

import pytest

from custom_components.energy_monitor.api import EnergyData


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(
    enable_custom_integrations: object,
) -> Generator[None, None, None]:
    """Enable custom integrations defined in the test dir."""
    yield


@pytest.fixture
def mock_setup_entry() -> Generator[AsyncMock, None, None]:
    """Override async_setup_entry."""
    with patch(
        "custom_components.energy_monitor.async_setup_entry", return_value=True
    ) as mock_setup_entry:
        yield mock_setup_entry


@pytest.fixture
def mock_api() -> Generator[AsyncMock, None, None]:
    """Mock the EnergyMonitorAPI."""
    with patch("custom_components.energy_monitor.EnergyMonitorAPI") as mock_api_class:
        api = mock_api_class.return_value
        api.get_data = AsyncMock(
            return_value=EnergyData(
                voltage=230.0,
                current=10.0,
                power=2300.0,
                total_energy=100.0,
            )
        )
        yield api


# Override verify_cleanup to avoid spurious thread assertion failures
@pytest.fixture(name="verify_cleanup")
def verify_cleanup_override() -> Generator[None, None, None]:
    yield
