"""Test component setup."""

from unittest.mock import patch

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.energy_monitor.const import CONF_COST_PER_KWH, CONF_HOST, DOMAIN


async def test_async_setup_entry(hass: HomeAssistant) -> None:
    """Test a successful setup entry."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_HOST: "simulate", CONF_COST_PER_KWH: 0.15},
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.energy_monitor.EnergyMonitorApiClient.async_get_data",
        return_value={"power": 100, "energy": 10},
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    assert entry.state.value == "loaded"

    # Unload to clean up resources
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def test_async_unload_entry(hass: HomeAssistant) -> None:
    """Test a successful unload entry."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_HOST: "simulate", CONF_COST_PER_KWH: 0.15},
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.energy_monitor.EnergyMonitorApiClient.async_get_data",
        return_value={"power": 100, "energy": 10},
    ):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state.value == "not_loaded"
