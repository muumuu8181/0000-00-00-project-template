import logging
import sqlite3


class Database:
    def __init__(self, db_path: str) -> None:
        self.db_path = db_path
        self.logger = logging.getLogger("Database")

    def create_table(self) -> None:
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS notifications (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        timestamp TEXT NOT NULL,
                        priority TEXT NOT NULL,
                        message TEXT NOT NULL,
                        status TEXT NOT NULL
                    )
                """)
                conn.commit()
        except sqlite3.Error as e:
            self.logger.error(f"Failed to create table: {e}")
            raise

    def log_notification(
        self, timestamp: str, priority: str, message: str, status: str
    ) -> bool:
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    INSERT INTO notifications (timestamp, priority, message, status)
                    VALUES (?, ?, ?, ?)
                """,
                    (timestamp, priority, message, status),
                )
                conn.commit()
            return True
        except sqlite3.Error as e:
            self.logger.error(f"Failed to log notification: {e}")
            return False
