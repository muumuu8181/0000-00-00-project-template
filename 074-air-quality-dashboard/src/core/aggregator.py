import random
from typing import List, Optional
from datetime import datetime
from .models import AirQualityData


class SensorSource:
    async def get_data(self) -> AirQualityData:
        raise NotImplementedError


class MockSensorSource(SensorSource):
    def __init__(self, location: str = "living_room"):
        self.location = location

    async def get_data(self) -> AirQualityData:
        # Simulate realistic values
        return AirQualityData(
            pm25=random.uniform(5, 35),
            co2=random.uniform(400, 1200),
            voc=random.uniform(0, 500),
            humidity=random.uniform(30, 60),
            temperature=random.uniform(18, 25),
            timestamp=datetime.now(),
        )


class DataAggregator:
    def __init__(self):
        self._sources: List[SensorSource] = []
        self._history: List[AirQualityData] = []

    def add_source(self, source: SensorSource):
        self._sources.append(source)

    async def aggregate(self) -> AirQualityData:
        if not self._sources:
            return AirQualityData(0, 0, 0, 0, 0)

        total_pm25 = 0.0
        total_co2 = 0.0
        total_voc = 0.0
        total_humidity = 0.0
        total_temp = 0.0
        count = 0

        for source in self._sources:
            try:
                data = await source.get_data()
                total_pm25 += data.pm25
                total_co2 += data.co2
                total_voc += data.voc
                total_humidity += data.humidity
                total_temp += data.temperature
                count += 1
            except Exception as e:
                print(f"Error fetching data from source: {e}")

        if count == 0:
            return AirQualityData(0, 0, 0, 0, 0)

        result = AirQualityData(
            pm25=total_pm25 / count,
            co2=total_co2 / count,
            voc=total_voc / count,
            humidity=total_humidity / count,
            temperature=total_temp / count,
            timestamp=datetime.now(),
        )
        self._history.append(result)
        # Keep last 100 entries
        if len(self._history) > 100:
            self._history.pop(0)

        return result

    def get_latest(self) -> Optional[AirQualityData]:
        if not self._history:
            return None
        return self._history[-1]
