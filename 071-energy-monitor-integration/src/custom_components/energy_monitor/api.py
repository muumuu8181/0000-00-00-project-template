"""Sample API Client."""

import asyncio
import logging
import random
import socket

import aiohttp

TIMEOUT = 10

_LOGGER = logging.getLogger(__name__)


class EnergyMonitorApiClient:
    """Sample API Client."""

    def __init__(self, host: str, session: aiohttp.ClientSession) -> None:
        """Sample API Client."""
        self._host = host
        self._session = session

    async def async_get_data(self) -> dict:
        """Get data from the API."""
        if self._host == "simulate":
            # Simulate a delay
            await asyncio.sleep(0.5)
            # Return random data
            power = random.uniform(100, 3000)  # Watts
            return {
                "power": power,
                "energy": power * 1 / 1000,  # Simplified accumulation simulation
                "voltage": 120 + random.uniform(-5, 5),
                "current": power / 120,
            }

        url = f"http://{self._host}/api/status"
        try:
            async with asyncio.timeout(TIMEOUT):
                response = await self._session.get(url)
                response.raise_for_status()
                return await response.json()
        except TimeoutError as exception:
            _LOGGER.error("Timeout fetching information from %s - %s", url, exception)
            raise Exception(
                f"Error fetching information from {url} - {exception}"
            ) from exception
        except (aiohttp.ClientError, socket.gaierror) as exception:
            _LOGGER.error("Error fetching information from %s - %s", url, exception)
            raise Exception(
                f"Error fetching information from {url} - {exception}"
            ) from exception
        except Exception as exception:  # pylint: disable=broad-except
            _LOGGER.error("Something really wrong happened! - %s", exception)
            raise Exception(
                f"Something really wrong happened! - {exception}"
            ) from exception
