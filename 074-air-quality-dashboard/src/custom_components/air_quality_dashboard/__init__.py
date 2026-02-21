import logging
from homeassistant.core import HomeAssistant
from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN
from src.core.aggregator import DataAggregator, MockSensorSource
from src.core.analyzer import HealthAnalyzer

_LOGGER = logging.getLogger(__name__)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    hass.data.setdefault(DOMAIN, {})

    aggregator = DataAggregator()
    # In a real scenario, sources would be configured via config flow
    aggregator.add_source(MockSensorSource("living_room"))

    analyzer = HealthAnalyzer()

    hass.data[DOMAIN][entry.entry_id] = {"aggregator": aggregator, "analyzer": analyzer}

    # Forward the setup to the sensor platform.
    await hass.config_entries.async_forward_entry_setups(entry, ["sensor"])
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unload_ok = await hass.config_entries.async_unload_platforms(entry, ["sensor"])
    if unload_ok:
        hass.data[DOMAIN].pop(entry.entry_id)
    return unload_ok
