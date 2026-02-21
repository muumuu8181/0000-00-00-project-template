"""Test component setup."""

from unittest.mock import AsyncMock

from homeassistant.const import CONF_HOST
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.energy_monitor.const import (
    CONF_ANOMALY_THRESHOLD,
    CONF_COST_PER_KWH,
    DOMAIN,
)


async def test_setup_unload_entry(hass: HomeAssistant, mock_api: AsyncMock) -> None:
    """Test setup and unload."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_HOST: "192.168.1.100",
            CONF_COST_PER_KWH: 0.15,
            CONF_ANOMALY_THRESHOLD: 3000,
        },
    )
    entry.add_to_hass(hass)

    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert DOMAIN in hass.data
    assert entry.entry_id in hass.data[DOMAIN]

    # Check if sensors were created
    assert hass.states.get("sensor.energy_monitor_current_power")
    assert hass.states.get("sensor.energy_monitor_total_energy")
    assert hass.states.get("sensor.energy_monitor_estimated_cost")
    assert hass.states.get("binary_sensor.energy_monitor_anomaly")

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.entry_id not in hass.data[DOMAIN]
