import os
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from src.models import DBEvent, EventCreate, Severity, EventType
from src.notifications import send_pushover_notification

DEDUPLICATION_WINDOW = int(os.getenv("DEDUPLICATION_WINDOW_SECONDS", "60"))
TIMEZONE_STR = os.getenv("TIMEZONE", "UTC")


def assess_severity(event: EventCreate) -> Severity:
    """
    Determine severity based on event type and time.
    """
    # Use provided timestamp or current time
    ts = event.timestamp or datetime.now(timezone.utc)
    # Ensure timezone awareness if naive
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=timezone.utc)

    # Convert to configured timezone
    try:
        tz = ZoneInfo(TIMEZONE_STR)
        local_ts = ts.astimezone(tz)
    except Exception:
        # Fallback to UTC if invalid timezone
        local_ts = ts

    hour = local_ts.hour

    if event.event_type == EventType.DOOR:
        if event.value.lower() in ["open", "opened", "on"]:
            # Night time door opening is critical
            if hour < 6 or hour > 22:
                return Severity.CRITICAL
            return Severity.MEDIUM
        return Severity.LOW

    if event.event_type == EventType.MOTION:
        # Night time motion is high
        if hour < 6 or hour > 22:
            return Severity.HIGH
        return Severity.LOW

    if event.event_type == EventType.CAMERA:
        if "person" in event.value.lower():
            return Severity.HIGH
        return Severity.MEDIUM

    return Severity.LOW


async def find_duplicate(session: AsyncSession, event: EventCreate) -> DBEvent | None:
    """
    Check if a similar event happened recently.
    """
    # Use provided timestamp or current time
    ts = event.timestamp or datetime.now(timezone.utc)
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=timezone.utc)

    window_start = ts - timedelta(seconds=DEDUPLICATION_WINDOW)

    query = (
        select(DBEvent)
        .where(
            DBEvent.sensor_id == event.sensor_id,
            DBEvent.event_type == str(event.event_type.value),
            DBEvent.value == event.value,
            DBEvent.timestamp >= window_start,
        )
        .order_by(DBEvent.timestamp.desc())
    )

    result = await session.execute(query)
    return result.scalars().first()


async def process_event(session: AsyncSession, event_data: EventCreate) -> DBEvent:
    """
    Main entry point for processing an incoming event.
    """
    # 1. Deduplication
    existing = await find_duplicate(session, event_data)
    if existing:
        return existing

    # 2. Assess Severity
    severity = assess_severity(event_data)

    # 3. Create DB Object
    ts = event_data.timestamp or datetime.now(timezone.utc)
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=timezone.utc)

    new_event = DBEvent(
        event_type=event_data.event_type.value,
        sensor_id=event_data.sensor_id,
        value=event_data.value,
        severity=severity.value,
        timestamp=ts,
        processed=False,
    )

    session.add(new_event)
    await session.commit()
    await session.refresh(new_event)

    if severity in [Severity.HIGH, Severity.CRITICAL]:
        await send_pushover_notification(new_event)

    return new_event
