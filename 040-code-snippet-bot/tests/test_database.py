import pytest

from src.database import Database


@pytest.mark.asyncio
async def test_database_init(db: Database) -> None:
    # Test initialization by checking if tables exist
    row = await db.fetch_one(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='snippets'"
    )
    assert row

    await db.execute(
        "INSERT INTO snippets (code, language, title, author_id) VALUES (?, ?, ?, ?)",
        ("print(1)", "python", "Test", 1),
    )
    row = await db.fetch_one("SELECT * FROM snippets WHERE id = 1")
    assert row
    assert row["code"] == "print(1)"
