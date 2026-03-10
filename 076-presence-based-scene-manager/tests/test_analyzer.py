from datetime import datetime

import pytest

from src.analyzer import PatternAnalyzer


@pytest.fixture
def analyzer() -> PatternAnalyzer:
    return PatternAnalyzer()


def test_suggest_scene_time_based(analyzer: PatternAnalyzer) -> None:
    current_time = datetime(2024, 1, 1, 19, 0, 0)

    # History: Scene X activated around 7pm yesterday
    history = [
        {
            "timestamp": "2023-12-31T19:00:00",
            "entity_id": "scene.evening",
            "state": "on",
            "event_type": "scene_activation",
        },
        {
            "timestamp": "2023-12-30T19:00:00",
            "entity_id": "scene.evening",
            "state": "on",
            "event_type": "scene_activation",
        },
    ]

    suggestion = analyzer.suggest_scene(current_time, history)
    assert suggestion is not None
    scene, confidence = suggestion
    assert scene == "scene.evening"
    assert confidence > 0.0


def test_suggest_scene_trigger_based(analyzer: PatternAnalyzer) -> None:
    current_time = datetime(2024, 1, 1, 18, 0, 0)

    trigger_event = {
        "timestamp": current_time.isoformat(),
        "entity_id": "sensor.presence",
        "state": "home",
        "event_type": "presence_change",
    }

    # History: Scene X follows trigger within 5 mins
    # t1 = yesterday 18:00
    t1_str = "2023-12-31T18:00:00"
    # t2 = yesterday 18:02
    t2_str = "2023-12-31T18:02:00"

    history = [
        {
            "timestamp": t1_str,
            "entity_id": "sensor.presence",
            "state": "home",
            "event_type": "presence_change",
        },
        {
            "timestamp": t2_str,
            "entity_id": "scene.welcome_home",
            "state": "on",
            "event_type": "scene_activation",
        },
    ]

    suggestion = analyzer.suggest_scene(
        current_time, history, recent_trigger_event=trigger_event
    )
    assert suggestion is not None
    scene, confidence = suggestion
    assert scene == "scene.welcome_home"
    assert confidence > 0.0


def test_no_suggestion_empty_history(analyzer: PatternAnalyzer) -> None:
    current_time = datetime.now()
    suggestion = analyzer.suggest_scene(current_time, [])
    assert suggestion is None
