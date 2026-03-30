from dataclasses import dataclass
from enum import Enum
from typing import Dict, List, Optional


class HealthLevel(Enum):
    GOOD = "Good"
    MODERATE = "Moderate"
    UNHEALTHY = "Unhealthy"
    HAZARDOUS = "Hazardous"


@dataclass
class SensorData:
    pm25: Optional[float] = None  # µg/m³
    co2: Optional[float] = None  # ppm
    voc: Optional[float] = None  # ppb
    humidity: Optional[float] = None  # %
    temperature: Optional[float] = None  # °C


@dataclass
class AggregatedStatus:
    average_pm25: Optional[float]
    average_co2: Optional[float]
    average_voc: Optional[float]
    average_humidity: Optional[float]
    average_temperature: Optional[float]
    health_level: HealthLevel
    recommendations: List[str]
    alerts: List[str]


class AirQualityAggregator:
    def __init__(self) -> None:
        self._readings: Dict[str, SensorData] = {}

    def add_reading(self, source_id: str, data: SensorData) -> None:
        """Add or update a reading from a specific sensor source."""
        self._readings[source_id] = data

    def get_aggregated_status(self) -> AggregatedStatus:
        """Calculate averages and determine health status."""
        if not self._readings:
            return AggregatedStatus(
                average_pm25=None,
                average_co2=None,
                average_voc=None,
                average_humidity=None,
                average_temperature=None,
                health_level=HealthLevel.GOOD,  # Default
                recommendations=["No data available."],
                alerts=[],
            )

        # Calculate averages
        pm25_values = [r.pm25 for r in self._readings.values() if r.pm25 is not None]
        co2_values = [r.co2 for r in self._readings.values() if r.co2 is not None]
        voc_values = [r.voc for r in self._readings.values() if r.voc is not None]
        hum_values = [
            r.humidity for r in self._readings.values() if r.humidity is not None
        ]
        temp_values = [
            r.temperature for r in self._readings.values() if r.temperature is not None
        ]

        avg_pm25 = sum(pm25_values) / len(pm25_values) if pm25_values else None
        avg_co2 = sum(co2_values) / len(co2_values) if co2_values else None
        avg_voc = sum(voc_values) / len(voc_values) if voc_values else None
        avg_hum = sum(hum_values) / len(hum_values) if hum_values else None
        avg_temp = sum(temp_values) / len(temp_values) if temp_values else None

        # Determine Health Level and Recommendations
        health_level = HealthLevel.GOOD
        recommendations = []
        alerts = []

        # Logic for PM2.5 (USA EPA Standards approx)
        if avg_pm25 is not None:
            if avg_pm25 > 35.0:
                health_level = HealthLevel.UNHEALTHY
                alerts.append(f"High PM2.5 levels detected ({avg_pm25:.1f} µg/m³).")
                recommendations.append("Close windows and run air purifier.")
            elif avg_pm25 > 12.0:
                if health_level == HealthLevel.GOOD:
                    health_level = HealthLevel.MODERATE
                recommendations.append(
                    "Air quality is moderate. "
                    "Sensitive groups should reduce outdoor exertion."
                )

        # Logic for CO2
        if avg_co2 is not None:
            if avg_co2 > 1000:
                # Don't downgrade if already hazardous
                if health_level != HealthLevel.HAZARDOUS:
                    if health_level == HealthLevel.GOOD:
                        health_level = HealthLevel.MODERATE
                recommendations.append(
                    "CO2 levels are high. Open windows for ventilation."
                )
            if avg_co2 > 2000:
                health_level = HealthLevel.UNHEALTHY
                alerts.append(
                    f"Very High CO2 levels ({avg_co2:.0f} ppm). "
                    "Immediate ventilation required."
                )

        # Logic for VOC
        if avg_voc is not None and avg_voc > 500:
            recommendations.append(
                "Elevated VOCs detected. Check for chemical sources."
            )

        # Logic for Humidity
        if avg_hum is not None:
            if avg_hum > 60:
                recommendations.append(
                    "High humidity. Use a dehumidifier to prevent mold."
                )
            elif avg_hum < 30:
                recommendations.append("Low humidity. Use a humidifier for comfort.")

        if not recommendations:
            recommendations.append("Air quality is good.")

        return AggregatedStatus(
            average_pm25=avg_pm25,
            average_co2=avg_co2,
            average_voc=avg_voc,
            average_humidity=avg_hum,
            average_temperature=avg_temp,
            health_level=health_level,
            recommendations=recommendations,
            alerts=alerts,
        )
