import sqlite3
import logging


class Database:
    def __init__(self, db_path: str):
        self.db_path = db_path
        self.logger = logging.getLogger("SmartNotificationRouter.DB")
        self._init_db()

    def _init_db(self) -> None:
        """Initialize the database schema."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS notifications (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                        target TEXT NOT NULL,
                        message TEXT NOT NULL,
                        priority TEXT NOT NULL,
                        status TEXT NOT NULL,
                        escalated BOOLEAN DEFAULT 0
                    )
                    """)
                conn.commit()
        except sqlite3.Error as e:
            self.logger.error(f"Database initialization error: {e}")

    def log_notification(
        self,
        target: str,
        message: str,
        priority: str,
        status: str,
        escalated: bool = False,
    ) -> None:
        """Log a notification to the database."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    INSERT INTO notifications (target, message, priority, status, escalated)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (target, message, priority, status, escalated),
                )
                conn.commit()
        except sqlite3.Error as e:
            self.logger.error(f"Failed to log notification: {e}")

    def get_recent_notifications(self, limit: int = 10) -> list[tuple]:
        """Retrieve recent notifications."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT * FROM notifications ORDER BY timestamp DESC LIMIT ?",
                    (limit,),
                )
                return cursor.fetchall()
        except sqlite3.Error as e:
            self.logger.error(f"Failed to fetch notifications: {e}")
            return []
