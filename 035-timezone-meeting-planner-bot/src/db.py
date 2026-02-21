import aiosqlite
from typing import Optional, Dict


class Database:
    def __init__(self, db_path: str):
        self.db_path = db_path

    async def init(self) -> None:
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    user_id INTEGER PRIMARY KEY,
                    timezone TEXT NOT NULL
                )
            """)
            await db.commit()

    async def set_timezone(self, user_id: int, timezone: str) -> None:
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                """
                INSERT OR REPLACE INTO users (user_id, timezone)
                VALUES (?, ?)
            """,
                (user_id, timezone),
            )
            await db.commit()

    async def get_timezone(self, user_id: int) -> Optional[str]:
        async with aiosqlite.connect(self.db_path) as db:
            async with db.execute(
                "SELECT timezone FROM users WHERE user_id = ?", (user_id,)
            ) as cursor:
                row = await cursor.fetchone()
                return row[0] if row else None

    async def get_all_timezones(self) -> Dict[int, str]:
        async with aiosqlite.connect(self.db_path) as db:
            async with db.execute("SELECT user_id, timezone FROM users") as cursor:
                rows = await cursor.fetchall()
                return {row[0]: row[1] for row in rows}
