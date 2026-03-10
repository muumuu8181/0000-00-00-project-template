import logging
import sqlite3
from datetime import datetime, timedelta
from typing import Any, Dict, List

logger = logging.getLogger(__name__)


class DatabaseManager:
    def __init__(self, db_path: str):
        self.db_path = db_path

    def _get_connection(self) -> sqlite3.Connection:
        return sqlite3.connect(self.db_path)

    def init_db(self) -> None:
        try:
            with self._get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS events (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        timestamp TEXT NOT NULL,
                        entity_id TEXT NOT NULL,
                        state TEXT NOT NULL,
                        event_type TEXT NOT NULL
                    )
                """)
                conn.commit()
        except sqlite3.Error as e:
            logger.error(f"Error initializing database: {e}")
            raise

    def log_event(self, entity_id: str, state: str, event_type: str) -> None:
        try:
            timestamp = datetime.now().isoformat()
            with self._get_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO events (timestamp, entity_id, state, event_type)
                    VALUES (?, ?, ?, ?)
                """
                cursor.execute(query, (timestamp, entity_id, state, event_type))
                conn.commit()
        except sqlite3.Error as e:
            logger.error(f"Error logging event: {e}")
            raise

    def get_recent_events(self, days: int = 7) -> List[Dict[str, Any]]:
        try:
            cutoff = (datetime.now() - timedelta(days=days)).isoformat()
            with self._get_connection() as conn:
                conn.row_factory = sqlite3.Row
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT * FROM events WHERE timestamp > ? ORDER BY timestamp ASC",
                    (cutoff,),
                )
                rows = cursor.fetchall()
                return [dict(row) for row in rows]
        except sqlite3.Error as e:
            logger.error(f"Error fetching history: {e}")
            return []
