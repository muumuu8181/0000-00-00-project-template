"""DataUpdateCoordinator for Energy Monitor."""

import logging
from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import EnergyData, EnergyMonitorAPI
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


class EnergyMonitorCoordinator(DataUpdateCoordinator[EnergyData]):
    """Class to manage fetching data from the API."""

    def __init__(self, hass: HomeAssistant, api: EnergyMonitorAPI) -> None:
        """Initialize."""
        super().__init__(
            hass=hass,
            logger=_LOGGER,
            name=DOMAIN,
            update_interval=timedelta(seconds=30),
        )
        self.api = api

    async def _async_update_data(self) -> EnergyData:
        """Update data via library."""
        try:
            return await self.api.get_data()
        except Exception as exception:
            raise UpdateFailed(
                f"Error communicating with API: {exception}"
            ) from exception
