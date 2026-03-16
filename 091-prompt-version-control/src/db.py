import sqlite3
import os
from contextlib import contextmanager
from typing import Generator, Any, List, Optional, Tuple


class Database:
    def __init__(self, db_path: str):
        self.db_path = db_path

    def init_db(self) -> None:
        """Initialize the database schema."""
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        with self.get_connection() as conn:
            conn.executescript("""
                CREATE TABLE IF NOT EXISTS blobs (
                    hash TEXT PRIMARY KEY,
                    content TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS commits (
                    hash TEXT PRIMARY KEY,
                    parent_hash TEXT,
                    message TEXT NOT NULL,
                    author TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (parent_hash) REFERENCES commits(hash)
                );

                CREATE TABLE IF NOT EXISTS commit_files (
                    commit_hash TEXT,
                    path TEXT,
                    blob_hash TEXT,
                    PRIMARY KEY (commit_hash, path),
                    FOREIGN KEY (commit_hash) REFERENCES commits(hash),
                    FOREIGN KEY (blob_hash) REFERENCES blobs(hash)
                );

                CREATE TABLE IF NOT EXISTS refs (
                    name TEXT PRIMARY KEY,
                    commit_hash TEXT,
                    type TEXT CHECK(type IN ('branch', 'tag')),
                    FOREIGN KEY (commit_hash) REFERENCES commits(hash)
                );

                CREATE TABLE IF NOT EXISTS config (
                    key TEXT PRIMARY KEY,
                    value TEXT
                );

                CREATE TABLE IF NOT EXISTS staging (
                    path TEXT PRIMARY KEY,
                    blob_hash TEXT,
                    FOREIGN KEY (blob_hash) REFERENCES blobs(hash)
                );
            """)

    @contextmanager
    def get_connection(self) -> Generator[sqlite3.Connection, None, None]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def execute(self, query: str, params: Tuple[Any, ...] = ()) -> sqlite3.Cursor:
        with self.get_connection() as conn:
            return conn.execute(query, params)

    def fetchone(self, query: str, params: Tuple[Any, ...] = ()) -> Optional[Any]:
        # sqlite3.Row is loosely typed as Any in stubs sometimes
        with self.get_connection() as conn:
            cursor = conn.execute(query, params)
            row = cursor.fetchone()
            return row

    def fetchall(self, query: str, params: Tuple[Any, ...] = ()) -> List[Any]:
        with self.get_connection() as conn:
            cursor = conn.execute(query, params)
            return cursor.fetchall()
