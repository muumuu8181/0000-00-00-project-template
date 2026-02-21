import pytest
from datetime import datetime, timedelta, timezone
from unittest.mock import patch
from sqlalchemy.ext.asyncio import AsyncSession

from src.models import EventCreate, EventType, Severity
from src.logic import assess_severity, process_event

@pytest.mark.asyncio
async def test_assess_severity_motion_night():
    # Motion at 2 AM UTC (default UTC timezone)
    dt = datetime(2023, 1, 1, 2, 0, 0, tzinfo=timezone.utc)
    event = EventCreate(
        event_type=EventType.MOTION,
        sensor_id="sensor.motion_front",
        value="detected",
        timestamp=dt
    )
    # Default is UTC, so 2 AM is night -> HIGH
    assert assess_severity(event) == Severity.HIGH

@pytest.mark.asyncio
async def test_assess_severity_door_day():
    # Door at 2 PM (14:00) UTC
    dt = datetime(2023, 1, 1, 14, 0, 0, tzinfo=timezone.utc)
    event = EventCreate(
        event_type=EventType.DOOR,
        sensor_id="sensor.door_front",
        value="open",
        timestamp=dt
    )
    # Default is UTC, 14:00 is day -> MEDIUM
    assert assess_severity(event) == Severity.MEDIUM

@pytest.mark.asyncio
async def test_deduplication(db_session: AsyncSession):
    now = datetime.now(timezone.utc)

    event1 = EventCreate(
        event_type=EventType.MOTION,
        sensor_id="sensor.motion_hall",
        value="detected",
        timestamp=now
    )

    # Process first event
    res1 = await process_event(db_session, event1)
    assert res1.id is not None

    # Process duplicate event (same time/sensor)
    event2 = EventCreate(
        event_type=EventType.MOTION,
        sensor_id="sensor.motion_hall",
        value="detected",
        timestamp=now + timedelta(seconds=10) # Within 60s window
    )
    res2 = await process_event(db_session, event2)

    # Should be the same DB object ID (or logically same)
    assert res2.id == res1.id

    # Process distinct event (outside window)
    event3 = EventCreate(
        event_type=EventType.MOTION,
        sensor_id="sensor.motion_hall",
        value="detected",
        timestamp=now + timedelta(seconds=70) # Outside 60s window
    )
    res3 = await process_event(db_session, event3)
    assert res3.id != res1.id

@pytest.mark.asyncio
async def test_assess_severity_timezone():
    # Test with Asia/Tokyo (UTC+9)
    # 20:00 UTC = 05:00 JST (Night, < 6) -> High
    # 02:00 UTC = 11:00 JST (Day) -> Low

    with patch("src.logic.TIMEZONE_STR", "Asia/Tokyo"):
        # Case 1: 20:00 UTC -> 05:00 JST (Night)
        dt_night_utc = datetime(2023, 1, 1, 20, 0, 0, tzinfo=timezone.utc)
        event_night = EventCreate(
            event_type=EventType.MOTION,
            sensor_id="s1",
            value="detected",
            timestamp=dt_night_utc
        )
        assert assess_severity(event_night) == Severity.HIGH

        # Case 2: 02:00 UTC -> 11:00 JST (Day)
        dt_day_utc = datetime(2023, 1, 1, 2, 0, 0, tzinfo=timezone.utc)
        event_day = EventCreate(
            event_type=EventType.MOTION,
            sensor_id="s1",
            value="detected",
            timestamp=dt_day_utc
        )
        assert assess_severity(event_day) == Severity.LOW

@pytest.mark.asyncio
async def test_notification_sent(db_session: AsyncSession):
    # Mock send_pushover_notification
    with patch("src.logic.send_pushover_notification") as mock_notify:
        event = EventCreate(
            event_type=EventType.CAMERA,
            sensor_id="cam1",
            value="person detected", # Severity High
            timestamp=datetime.now(timezone.utc)
        )
        await process_event(db_session, event)
        mock_notify.assert_called_once()

@pytest.mark.asyncio
async def test_notification_not_sent_low_severity(db_session: AsyncSession):
    with patch("src.logic.send_pushover_notification") as mock_notify:
        event = EventCreate(
            event_type=EventType.DOOR,
            sensor_id="door1",
            value="closed", # Severity Low
            timestamp=datetime.now(timezone.utc)
        )
        await process_event(db_session, event)
        mock_notify.assert_not_called()
