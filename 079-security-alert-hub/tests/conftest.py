import os
import sqlite3
import tempfile
from unittest.mock import patch

import pytest

from src.database import AlertRepository


@pytest.fixture
def db_path():
    # Create temp file
    fd, path = tempfile.mkstemp()
    os.close(fd)

    # Initialize schema
    conn = sqlite3.connect(path)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            source TEXT NOT NULL,
            alert_type TEXT NOT NULL,
            severity TEXT NOT NULL,
            message TEXT NOT NULL,
            metadata TEXT
        )
    """)
    conn.commit()
    conn.close()

    yield path

    # Cleanup
    if os.path.exists(path):
        os.remove(path)


@pytest.fixture
def repo(db_path):
    return AlertRepository(db_path=db_path)


@pytest.fixture
def client(repo):
    # Patch the repo, deduplicator repo, and notifier
    with (
        patch("src.app.repo", repo),
        patch("src.app.deduplicator.repository", repo),
        patch("src.app.notifier"),
    ):
        from src.app import app

        app.config["TESTING"] = True

        with app.test_client() as client:
            yield client
