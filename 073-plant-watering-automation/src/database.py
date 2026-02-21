import aiosqlite
import logging
from datetime import datetime
from typing import List, Optional, Dict, Any

logger = logging.getLogger(__name__)


class Database:
    def __init__(self, db_url: str):
        # db_url is expected to be like "sqlite+aiosqlite:///file.db" or just "file.db"
        # For aiosqlite, we just need the file path.
        if ":///" in db_url:
            self.db_path = db_url.split(":///")[1]
        else:
            self.db_path = db_url

    async def init_db(self) -> None:
        """Initialize the database tables."""
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                """
                CREATE TABLE IF NOT EXISTS actions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    action TEXT NOT NULL,
                    details TEXT
                )
            """
            )
            await db.execute(
                """
                CREATE TABLE IF NOT EXISTS sensor_readings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    moisture REAL NOT NULL,
                    temperature REAL
                )
            """
            )
            await db.commit()
            logger.info("Database initialized.")

    async def log_action(self, action: str, details: str = "") -> None:
        """Log an action taken by the system."""
        timestamp = datetime.now().isoformat()
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "INSERT INTO actions (timestamp, action, details) VALUES (?, ?, ?)",
                (timestamp, action, details),
            )
            await db.commit()
            logger.info(f"Logged action: {action} - {details}")

    async def log_sensor_reading(
        self, moisture: float, temperature: Optional[float] = None
    ) -> None:
        """Log a sensor reading."""
        timestamp = datetime.now().isoformat()
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "INSERT INTO sensor_readings (timestamp, moisture, temperature) VALUES (?, ?, ?)",
                (timestamp, moisture, temperature),
            )
            await db.commit()

    async def get_recent_actions(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get the most recent actions."""
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(
                "SELECT * FROM actions ORDER BY timestamp DESC LIMIT ?", (limit,)
            ) as cursor:
                rows = await cursor.fetchall()
                return [dict(row) for row in rows]

    async def get_recent_readings(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Get the most recent sensor readings."""
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(
                "SELECT * FROM sensor_readings ORDER BY timestamp DESC LIMIT ?",
                (limit,),
            ) as cursor:
                rows = await cursor.fetchall()
                return [dict(row) for row in rows]
