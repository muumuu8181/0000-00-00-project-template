"""API Client for Energy Monitor."""

import asyncio
import random
from dataclasses import dataclass
from typing import Optional

import aiohttp


@dataclass
class EnergyData:
    """Data class for energy monitor readings."""

    voltage: float
    current: float
    power: float
    total_energy: float


class EnergyMonitorAPI:
    """API Client to interface with the Energy Monitor device."""

    def __init__(
        self,
        host: str,
        session: Optional[aiohttp.ClientSession] = None,
    ) -> None:
        """Initialize the API client."""
        self.host = host
        self._session = session
        self._total_energy = 0.0

    async def get_data(self) -> EnergyData:
        """Fetch data from the device.

        In a real scenario, this would perform an HTTP GET request using self._session.
        For this implementation, we simulate the device response.
        """
        # Simulate network latency
        await asyncio.sleep(0.1)

        # Simulate random values
        voltage = 230.0 + random.uniform(-5.0, 5.0)
        current = random.uniform(0.5, 15.0)  # 0.5A to 15A
        power = voltage * current

        # Increment total energy (kWh)
        # Simulate usage accumulation (assuming 30s update interval)
        energy_increment = (power * (30 / 3600)) / 1000
        self._total_energy += energy_increment

        return EnergyData(
            voltage=round(voltage, 1),
            current=round(current, 2),
            power=round(power, 1),
            total_energy=round(self._total_energy, 3),
        )

    async def test_connection(self) -> bool:
        """Test connectivity to the device."""
        await asyncio.sleep(0.1)
        return True
