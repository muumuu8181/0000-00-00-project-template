import aiosqlite
import logging
from typing import List, Optional
from datetime import datetime

logger = logging.getLogger(__name__)


class Database:
    def __init__(self, db_path: str):
        self.db_path = db_path

    async def init_db(self) -> None:
        """Initialize the database with necessary tables."""
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    discord_id INTEGER UNIQUE NOT NULL,
                    is_active BOOLEAN DEFAULT 1
                )
            """
            )
            await db.execute(
                """
                CREATE TABLE IF NOT EXISTS skills (
                    user_id INTEGER,
                    skill TEXT,
                    FOREIGN KEY(user_id) REFERENCES users(id),
                    UNIQUE(user_id, skill)
                )
            """
            )
            await db.execute(
                """
                CREATE TABLE IF NOT EXISTS pairing_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user1_id INTEGER,
                    user2_id INTEGER,
                    match_date TEXT,
                    FOREIGN KEY(user1_id) REFERENCES users(id),
                    FOREIGN KEY(user2_id) REFERENCES users(id)
                )
            """
            )
            await db.commit()

    async def add_user(self, discord_id: int) -> int:
        """Add a new user or ensure they exist. Returns user ID."""
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "INSERT OR IGNORE INTO users (discord_id) VALUES (?)", (discord_id,)
            )
            await db.commit()
            async with db.execute(
                "SELECT id FROM users WHERE discord_id = ?", (discord_id,)
            ) as cursor:
                row = await cursor.fetchone()
                if row:
                    return row[0]
                raise ValueError("User could not be created or retrieved")

    async def get_user(self, discord_id: int) -> Optional[dict]:
        """Get user details by Discord ID."""
        async with aiosqlite.connect(self.db_path) as db:
            async with db.execute(
                "SELECT id, discord_id, is_active FROM users WHERE discord_id = ?",
                (discord_id,),
            ) as cursor:
                row = await cursor.fetchone()
                if row:
                    return {
                        "id": row[0],
                        "discord_id": row[1],
                        "is_active": bool(row[2]),
                    }
        return None

    async def update_activity(self, discord_id: int, is_active: bool) -> None:
        """Update user's active status."""
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "UPDATE users SET is_active = ? WHERE discord_id = ?",
                (is_active, discord_id),
            )
            await db.commit()

    async def add_skill(self, discord_id: int, skill: str) -> None:
        """Add a skill to a user."""
        user = await self.get_user(discord_id)
        if not user:
            raise ValueError("User not found")

        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "INSERT OR IGNORE INTO skills (user_id, skill) VALUES (?, ?)",
                (user["id"], skill),
            )
            await db.commit()

    async def remove_skill(self, discord_id: int, skill: str) -> None:
        """Remove a skill from a user."""
        user = await self.get_user(discord_id)
        if not user:
            raise ValueError("User not found")

        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "DELETE FROM skills WHERE user_id = ? AND skill = ?",
                (user["id"], skill),
            )
            await db.commit()

    async def get_skills(self, user_id: int) -> List[str]:
        """Get list of skills for a user."""
        async with aiosqlite.connect(self.db_path) as db:
            async with db.execute(
                "SELECT skill FROM skills WHERE user_id = ?", (user_id,)
            ) as cursor:
                rows = await cursor.fetchall()
                return [row[0] for row in rows]

    async def get_active_users(self) -> List[dict]:
        """Get all active users with their skills."""
        async with aiosqlite.connect(self.db_path) as db:
            async with db.execute(
                "SELECT id, discord_id FROM users WHERE is_active = 1"
            ) as cursor:
                rows = await cursor.fetchall()
                users = []
                for row in rows:
                    uid, did = row
                    skills = await self.get_skills(uid)
                    users.append({"id": uid, "discord_id": did, "skills": skills})
                return users

    async def record_match(self, user1_id: int, user2_id: int) -> None:
        """Record a match between two users."""
        date_str = datetime.now().isoformat()
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "INSERT INTO pairing_history (user1_id, user2_id, match_date) VALUES (?, ?, ?)",
                (user1_id, user2_id, date_str),
            )
            await db.commit()

    async def get_history(self, user_id: int, limit: int = 5) -> List[dict]:
        """Get recent pairing history for a user."""
        async with aiosqlite.connect(self.db_path) as db:
            # Check as user1 or user2
            query = """
                SELECT user1_id, user2_id, match_date
                FROM pairing_history
                WHERE user1_id = ? OR user2_id = ?
                ORDER BY match_date DESC
                LIMIT ?
            """
            async with db.execute(query, (user_id, user_id, limit)) as cursor:
                rows = await cursor.fetchall()
                history = []
                for r in rows:
                    partner_id = r[1] if r[0] == user_id else r[0]
                    history.append({"partner_id": partner_id, "date": r[2]})
                return history
