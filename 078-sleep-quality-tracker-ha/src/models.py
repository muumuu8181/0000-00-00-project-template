from dataclasses import dataclass
from datetime import datetime
from typing import Optional


@dataclass
class SleepData:
    score: int
    end_time: datetime
    deep_sleep_duration: int  # in seconds
    rem_sleep_duration: int  # in seconds
    light_sleep_duration: int  # in seconds


@dataclass
class AutomationAction:
    scene_id: Optional[str] = None
    light_brightness: Optional[int] = None
    light_color_temp: Optional[int] = None  # Kelvin
    thermostat_temperature: Optional[float] = None
    message: Optional[str] = None
