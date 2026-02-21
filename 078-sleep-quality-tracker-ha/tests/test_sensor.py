"""Test the Sleep Quality Tracker Sensor."""

from unittest.mock import patch

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.sleep_quality_tracker.const import DOMAIN


async def test_sensor_setup(hass: HomeAssistant) -> None:
    """Test the sensor setup and state update."""
    entry = MockConfigEntry(domain=DOMAIN, data={"api_key": "test_key"})
    entry.add_to_hass(hass)

    mock_data = {
        "score": 85,
        "date": "2024-05-20",
        "deep_sleep_minutes": 100,
        "rem_sleep_minutes": 80,
    }

    with patch(
        "custom_components.sleep_quality_tracker.api.SleepDataAPI.get_sleep_data",
        return_value=mock_data,
    ) as mock_api:
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        # Check API was called
        mock_api.assert_called_once()

        # Check sensor state
        # The sensor entity_id is derived from name usually, or explicit.
        # We used _attr_unique_id in code, but entity_id will be sensor.sleep_quality_score
        state = hass.states.get("sensor.sleep_quality_score")
        assert state is not None
        assert state.state == "85"
        assert state.attributes["deep_sleep_minutes"] == 100
        assert state.attributes["rem_sleep_minutes"] == 80
