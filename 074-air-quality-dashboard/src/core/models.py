from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class AirQualityData:
    pm25: float  # µg/m³
    co2: float  # ppm
    voc: float  # ppb
    humidity: float  # %
    temperature: float  # °C
    timestamp: datetime = field(default_factory=datetime.now)


@dataclass
class HealthRecommendation:
    level: str  # "Good", "Moderate", "Unhealthy", "Hazardous"
    message: str
    action_required: bool


@dataclass
class AirQualityAlert:
    severity: str  # "warning", "critical"
    parameter: str
    value: float
    threshold: float
    message: str
