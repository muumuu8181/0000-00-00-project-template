import sqlite3
from typing import List, Optional, Dict, Any


class Database:
    def __init__(self, db_path: str):
        self.db_path = db_path
        self.conn: Optional[sqlite3.Connection] = None
        self._init_db()

    def _get_conn(self) -> sqlite3.Connection:
        if not self.conn:
            self.conn = sqlite3.connect(self.db_path)
            self.conn.row_factory = sqlite3.Row
        return self.conn

    def _init_db(self) -> None:
        conn = self._get_conn()
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS bookmarks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                channel_id INTEGER NOT NULL,
                message_id INTEGER NOT NULL,
                url TEXT NOT NULL,
                title TEXT,
                tags TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()

    def add_bookmark(
        self,
        user_id: int,
        channel_id: int,
        message_id: int,
        url: str,
        title: str,
        tags: Optional[List[str]] = None,
    ) -> int:
        conn = self._get_conn()
        cursor = conn.cursor()
        tags_str = ",".join(tags) if tags else ""
        cursor.execute(
            """
            INSERT INTO bookmarks (user_id, channel_id, message_id, url, title, tags)
            VALUES (?, ?, ?, ?, ?, ?)
        """,
            (user_id, channel_id, message_id, url, title, tags_str),
        )
        conn.commit()
        return cursor.lastrowid or 0

    def search_bookmarks(self, query: str) -> List[Dict[str, Any]]:
        conn = self._get_conn()
        cursor = conn.cursor()
        search_term = f"%{query}%"
        cursor.execute(
            """
            SELECT * FROM bookmarks
            WHERE title LIKE ? OR tags LIKE ? OR url LIKE ?
            ORDER BY created_at DESC, id DESC
        """,
            (search_term, search_term, search_term),
        )
        rows = cursor.fetchall()
        return [dict(row) for row in rows]

    def get_recent_bookmarks(self, limit: int = 10) -> List[Dict[str, Any]]:
        conn = self._get_conn()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT * FROM bookmarks
            ORDER BY created_at DESC, id DESC
            LIMIT ?
        """,
            (limit,),
        )
        rows = cursor.fetchall()
        return [dict(row) for row in rows]

    def delete_bookmark(self, bookmark_id: int, user_id: int) -> bool:
        conn = self._get_conn()
        cursor = conn.cursor()
        cursor.execute(
            """
            DELETE FROM bookmarks
            WHERE id = ? AND user_id = ?
        """,
            (bookmark_id, user_id),
        )
        conn.commit()
        return cursor.rowcount > 0

    def get_bookmark(self, bookmark_id: int) -> Optional[Dict[str, Any]]:
        conn = self._get_conn()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM bookmarks WHERE id = ?", (bookmark_id,))
        row = cursor.fetchone()
        return dict(row) if row else None

    def close(self) -> None:
        if self.conn:
            self.conn.close()
            self.conn = None
