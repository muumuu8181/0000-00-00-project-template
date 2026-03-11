import sqlite3
from typing import Any, List, Optional, Tuple


class Database:
    def __init__(self, db_path: str = "prompt_version_control.db"):
        self.db_path = db_path
        self.conn: Optional[sqlite3.Connection] = None

    def connect(self) -> None:
        self.conn = sqlite3.connect(self.db_path)
        self.conn.row_factory = sqlite3.Row

    def close(self) -> None:
        if self.conn:
            self.conn.close()
            self.conn = None

    def init_db(self) -> None:
        self.connect()
        if not self.conn:
            raise RuntimeError("Database connection failed")

        cursor = self.conn.cursor()

        # Commits table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS commits (
                hash TEXT PRIMARY KEY,
                message TEXT NOT NULL,
                author TEXT,
                timestamp REAL NOT NULL,
                prompt_text TEXT NOT NULL,
                parent_hash TEXT
            )
        """)

        # Branches table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS branches (
                name TEXT PRIMARY KEY,
                commit_hash TEXT NOT NULL,
                FOREIGN KEY (commit_hash) REFERENCES commits (hash)
            )
        """)

        # Tags table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tags (
                name TEXT PRIMARY KEY,
                commit_hash TEXT NOT NULL,
                FOREIGN KEY (commit_hash) REFERENCES commits (hash)
            )
        """)

        # Config table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS config (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )
        """)

        self.conn.commit()

    def execute(self, query: str, params: Tuple[Any, ...] = ()) -> sqlite3.Cursor:
        if not self.conn:
            self.connect()
        if not self.conn:
            raise RuntimeError("Database connection failed")
        return self.conn.execute(query, params)

    def commit(self) -> None:
        if self.conn:
            self.conn.commit()

    def fetchone(
        self, query: str, params: Tuple[Any, ...] = ()
    ) -> Optional[sqlite3.Row]:
        cursor = self.execute(query, params)
        return cursor.fetchone()  # type: ignore

    def fetchall(self, query: str, params: Tuple[Any, ...] = ()) -> List[sqlite3.Row]:
        cursor = self.execute(query, params)
        return cursor.fetchall()
