"""Test the Sleep Quality Tracker API."""

from unittest.mock import MagicMock

import pytest

from custom_components.sleep_quality_tracker.api import SleepDataAPI


@pytest.mark.asyncio
async def test_api_fetch() -> None:
    """Test fetching data from the API."""
    session = MagicMock()
    api = SleepDataAPI(session, "test_key")
    data = await api.get_sleep_data()

    assert "score" in data
    assert isinstance(data["score"], int)
    assert 0 <= data["score"] <= 100
    assert "date" in data
    assert "deep_sleep_minutes" in data
    assert "rem_sleep_minutes" in data
