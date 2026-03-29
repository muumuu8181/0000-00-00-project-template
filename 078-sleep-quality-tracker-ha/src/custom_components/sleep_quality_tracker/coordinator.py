"""DataUpdateCoordinator for Sleep Quality Tracker."""

import logging
from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import SleepDataAPI
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


class SleepDataUpdateCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Class to manage fetching data from the API."""

    def __init__(self, hass: HomeAssistant, api: SleepDataAPI) -> None:
        """Initialize."""
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            update_interval=timedelta(hours=1),
        )
        self.api = api

    async def _async_update_data(self) -> dict[str, Any]:
        """Update data via library."""
        try:
            return await self.api.get_sleep_data()
        except Exception as err:
            raise UpdateFailed(f"Error communicating with API: {err}") from err
