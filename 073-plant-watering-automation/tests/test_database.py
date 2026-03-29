from datetime import datetime, timedelta
from src.models import WateringEvent


def test_init_db(db_manager):
    """Test database initialization."""
    # Check if table exists
    with db_manager._get_connection() as conn:
        cursor = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='watering_history'"
        )
        assert cursor.fetchone() is not None


def test_log_and_retrieve_watering(db_manager):
    """Test logging and retrieving watering events."""
    now = datetime.now()
    event = WateringEvent(
        timestamp=now,
        duration_seconds=10,
        moisture_before=20.5,
        weather_condition="Clear",
        success=True,
        message="Test message",
    )

    # Log event
    event_id = db_manager.log_watering(event)
    assert event_id > 0

    # Retrieve last event
    last_event = db_manager.get_last_watering()
    assert last_event is not None
    assert last_event.id == event_id
    assert last_event.duration_seconds == 10
    assert last_event.success is True
    # Note: sqlite stores datetime as string, comparing might need tolerance or exact string match if isoformat used.
    # ISO format from python usually matches.
    assert last_event.timestamp.isoformat() == now.isoformat()


def test_get_history(db_manager):
    """Test retrieving history."""
    now = datetime.now()
    for i in range(5):
        event = WateringEvent(
            timestamp=now - timedelta(hours=i),
            duration_seconds=10,
            moisture_before=20.0 + i,
            weather_condition="Clear",
            success=True,
            message=f"Test {i}",
        )
        db_manager.log_watering(event)

    history = db_manager.get_history(limit=3)
    assert len(history) == 3
    # Ordered by timestamp DESC, so first one should be the most recent (i=0)
    assert history[0].message == "Test 0"
    assert history[2].message == "Test 2"
