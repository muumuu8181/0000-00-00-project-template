import pytest
import pytest_asyncio

from src.db import Database


@pytest.fixture
def db_path(tmp_path):
    d = tmp_path / "test.db"
    return str(d)


@pytest_asyncio.fixture
async def db(db_path):
    database = Database(db_path)
    await database.init_db()
    return database


@pytest.mark.asyncio
async def test_create_poll(db):
    poll_id = await db.create_poll(
        channel_id=123,
        message_id=456,
        creator_id=789,
        question="Test Question",
        options=["Option 1", "Option 2"],
        poll_type="standard",
    )
    assert poll_id is not None

    poll = await db.get_poll(poll_id)
    assert poll["question"] == "Test Question"
    assert len(poll["options"]) == 2
    assert poll["is_active"] is True


@pytest.mark.asyncio
async def test_vote(db):
    poll_id = await db.create_poll(
        channel_id=123,
        message_id=456,
        creator_id=789,
        question="Vote Test",
        options=["A", "B"],
        poll_type="standard",
    )

    # Vote for option 0 (A)
    success = await db.add_vote(poll_id, user_id=111, choices=[0])
    assert success is True

    # Vote for option 1 (B) - should update
    success = await db.add_vote(poll_id, user_id=111, choices=[1])
    assert success is True

    votes = await db.get_votes(poll_id)
    assert len(votes) == 1
    assert votes[0]["choices"] == [1]


@pytest.mark.asyncio
async def test_close_poll(db):
    poll_id = await db.create_poll(
        channel_id=123,
        message_id=456,
        creator_id=789,
        question="Close Test",
        options=["A"],
        poll_type="standard",
    )

    await db.close_poll(poll_id)

    poll = await db.get_poll(poll_id)
    assert poll["is_active"] is False

    # Voting on closed poll should fail
    # Note: add_vote logic might need to check is_active. Let's verify src/db.py
    success = await db.add_vote(poll_id, user_id=111, choices=[0])
    assert success is False
