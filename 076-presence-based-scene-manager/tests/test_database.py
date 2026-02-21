import sqlite3
from typing import Any

import pytest

from src.database import DatabaseManager


@pytest.fixture
def db_path(tmp_path: Any) -> str:
    d = tmp_path / "test_db.sqlite"
    return str(d)


def test_init_db(db_path: str) -> None:
    db = DatabaseManager(db_path)
    db.init_db()

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='events'"
    )
    assert cursor.fetchone() is not None
    conn.close()


def test_log_and_retrieve_event(db_path: str) -> None:
    db = DatabaseManager(db_path)
    db.init_db()

    db.log_event("sensor.presence", "home", "presence_change")

    events = db.get_recent_events(days=1)
    assert len(events) == 1
    assert events[0]["entity_id"] == "sensor.presence"
    assert events[0]["state"] == "home"
    assert events[0]["event_type"] == "presence_change"


def test_retrieve_empty(db_path: str) -> None:
    db = DatabaseManager(db_path)
    db.init_db()
    events = db.get_recent_events(days=1)
    assert len(events) == 0
