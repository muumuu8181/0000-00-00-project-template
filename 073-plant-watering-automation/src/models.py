from datetime import datetime
from pydantic import BaseModel
from typing import Optional


class SensorData(BaseModel):
    """Represents the current state of a sensor."""

    entity_id: str
    state: str
    attributes: dict
    last_updated: datetime


class WeatherData(BaseModel):
    """Represents the weather forecast."""

    will_rain: bool
    precipitation_probability: float
    description: str


class WateringEvent(BaseModel):
    """Represents a watering event log."""

    id: Optional[int] = None
    timestamp: datetime
    duration_seconds: int
    moisture_before: float
    weather_condition: str
    success: bool
    message: str


class PlantStatus(BaseModel):
    """Represents the current status of the plant system."""

    current_moisture: float
    is_raining: bool
    last_watered: Optional[datetime]
    needs_water: bool
    message: str
