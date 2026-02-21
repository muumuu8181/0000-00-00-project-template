import sqlite3
from datetime import datetime
from typing import List, Optional
from .models import WateringEvent


class DatabaseManager:
    def __init__(self, db_url: str):
        # Remove sqlite:/// prefix if present
        if db_url.startswith("sqlite:///"):
            self.db_path = db_url.replace("sqlite:///", "")
        else:
            self.db_path = db_url

    def _get_connection(self) -> sqlite3.Connection:
        return sqlite3.connect(self.db_path)

    def init_db(self) -> None:
        """Initialize the database schema."""
        query = """
        CREATE TABLE IF NOT EXISTS watering_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            duration_seconds INTEGER NOT NULL,
            moisture_before REAL NOT NULL,
            weather_condition TEXT NOT NULL,
            success BOOLEAN NOT NULL,
            message TEXT NOT NULL
        );
        """
        with self._get_connection() as conn:
            conn.execute(query)

    def log_watering(self, event: WateringEvent) -> int:
        """Log a watering event."""
        query = """
        INSERT INTO watering_history
        (timestamp, duration_seconds, moisture_before, weather_condition, success, message)
        VALUES (?, ?, ?, ?, ?, ?)
        """
        with self._get_connection() as conn:
            cursor = conn.execute(
                query,
                (
                    event.timestamp.isoformat(),
                    event.duration_seconds,
                    event.moisture_before,
                    event.weather_condition,
                    event.success,
                    event.message,
                ),
            )
            return cursor.lastrowid if cursor.lastrowid else -1

    def get_last_watering(self) -> Optional[WateringEvent]:
        """Get the most recent watering event."""
        query = """
        SELECT id, timestamp, duration_seconds, moisture_before, weather_condition, success, message
        FROM watering_history
        ORDER BY timestamp DESC
        LIMIT 1
        """
        with self._get_connection() as conn:
            cursor = conn.execute(query)
            row = cursor.fetchone()
            if row:
                return WateringEvent(
                    id=row[0],
                    timestamp=datetime.fromisoformat(row[1]),
                    duration_seconds=row[2],
                    moisture_before=row[3],
                    weather_condition=row[4],
                    success=bool(row[5]),
                    message=row[6],
                )
        return None

    def get_history(self, limit: int = 10) -> List[WateringEvent]:
        """Get watering history."""
        query = """
        SELECT id, timestamp, duration_seconds, moisture_before, weather_condition, success, message
        FROM watering_history
        ORDER BY timestamp DESC
        LIMIT ?
        """
        with self._get_connection() as conn:
            cursor = conn.execute(query, (limit,))
            rows = cursor.fetchall()
            return [
                WateringEvent(
                    id=row[0],
                    timestamp=datetime.fromisoformat(row[1]),
                    duration_seconds=row[2],
                    moisture_before=row[3],
                    weather_condition=row[4],
                    success=bool(row[5]),
                    message=row[6],
                )
                for row in rows
            ]
