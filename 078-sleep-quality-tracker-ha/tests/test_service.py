"""Test the Morning Adjustment Service."""

from unittest.mock import AsyncMock, patch

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.sleep_quality_tracker.const import (
    DOMAIN,
    SERVICE_APPLY_MORNING_ADJUSTMENTS,
)


async def test_morning_service_good_sleep(hass: HomeAssistant) -> None:
    """Test the service with good sleep (score >= 80)."""
    # Setup integration to register services
    entry = MockConfigEntry(domain=DOMAIN, data={"api_key": "test_key"})
    entry.add_to_hass(hass)

    with patch(
        "custom_components.sleep_quality_tracker.api.SleepDataAPI.get_sleep_data",
        return_value={"score": 85},
    ):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    # Mock sensor state
    hass.states.async_set("sensor.sleep_quality_score", "85")

    # Mock target services
    mock_light_turn_on = AsyncMock()
    hass.services.async_register("light", "turn_on", mock_light_turn_on)

    mock_switch_turn_on = AsyncMock()
    hass.services.async_register("switch", "turn_on", mock_switch_turn_on)

    mock_climate_set_temp = AsyncMock()
    hass.services.async_register("climate", "set_temperature", mock_climate_set_temp)

    # Call service
    await hass.services.async_call(
        DOMAIN,
        SERVICE_APPLY_MORNING_ADJUSTMENTS,
        {
            "sleep_score_entity_id": "sensor.sleep_quality_score",
            "light_entities": ["light.bedroom"],
            "coffee_maker_entity_id": "switch.coffee",
            "climate_entity_id": "climate.bedroom",
        },
        blocking=True,
    )

    # Check calls for GOOD sleep
    # Light 100%
    assert mock_light_turn_on.called
    call_args = mock_light_turn_on.call_args[0][0]
    assert call_args.data["entity_id"] == ["light.bedroom"]
    assert call_args.data["brightness_pct"] == 100

    # Climate 21
    assert mock_climate_set_temp.called
    call_args = mock_climate_set_temp.call_args[0][0]
    assert call_args.data["entity_id"] == "climate.bedroom"
    assert call_args.data["temperature"] == 21

    # Coffee On
    assert mock_switch_turn_on.called
    call_args = mock_switch_turn_on.call_args[0][0]
    assert call_args.data["entity_id"] == "switch.coffee"


async def test_morning_service_poor_sleep(hass: HomeAssistant) -> None:
    """Test the service with poor sleep (score <= 50)."""
    entry = MockConfigEntry(domain=DOMAIN, data={"api_key": "test_key"})
    entry.add_to_hass(hass)

    with patch(
        "custom_components.sleep_quality_tracker.api.SleepDataAPI.get_sleep_data",
        return_value={"score": 40},
    ):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    hass.states.async_set("sensor.sleep_quality_score", "40")

    mock_light_turn_on = AsyncMock()
    hass.services.async_register("light", "turn_on", mock_light_turn_on)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_APPLY_MORNING_ADJUSTMENTS,
        {
            "sleep_score_entity_id": "sensor.sleep_quality_score",
            "light_entities": ["light.bedroom"],
        },
        blocking=True,
    )

    # Check calls for POOR sleep
    # Light 20%
    assert mock_light_turn_on.called
    call_args = mock_light_turn_on.call_args[0][0]
    assert call_args.data["entity_id"] == ["light.bedroom"]
    assert call_args.data["brightness_pct"] == 20
