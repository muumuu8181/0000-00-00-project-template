from datetime import datetime

import pytest

from src.analyzer import SleepAnalyzer
from src.models import SleepData


@pytest.fixture
def mock_sleep_data() -> SleepData:
    return SleepData(
        score=70,
        end_time=datetime.now(),
        deep_sleep_duration=3600,
        rem_sleep_duration=3600,
        light_sleep_duration=3600,
    )


def test_analyzer_low_score(mock_sleep_data: SleepData) -> None:
    mock_sleep_data.score = 59
    action = SleepAnalyzer.analyze(mock_sleep_data)
    assert action.scene_id == "scene.morning_gentle"
    assert action.light_brightness == 100
    assert action.light_color_temp == 2700
    assert action.thermostat_temperature == 22.0


def test_analyzer_medium_score_lower_boundary(mock_sleep_data: SleepData) -> None:
    mock_sleep_data.score = 60
    action = SleepAnalyzer.analyze(mock_sleep_data)
    assert action.scene_id == "scene.morning_normal"
    assert action.light_brightness == 200
    assert action.light_color_temp == 4000
    assert action.thermostat_temperature == 21.0


def test_analyzer_medium_score_upper_boundary(mock_sleep_data: SleepData) -> None:
    mock_sleep_data.score = 80
    action = SleepAnalyzer.analyze(mock_sleep_data)
    assert action.scene_id == "scene.morning_normal"


def test_analyzer_high_score(mock_sleep_data: SleepData) -> None:
    mock_sleep_data.score = 81
    action = SleepAnalyzer.analyze(mock_sleep_data)
    assert action.scene_id == "scene.morning_energetic"
    assert action.light_brightness == 255
    assert action.light_color_temp == 6000
    assert action.thermostat_temperature == 20.0
