from unittest.mock import AsyncMock, patch

import pytest

from src.session import SessionManager, StandupState


@pytest.fixture
def manager() -> SessionManager:
    return SessionManager()


def test_start_session(manager: SessionManager) -> None:
    user_id = 123
    response = manager.start_session(user_id)
    assert response == "Good morning! What did you do yesterday?"

    session = manager.get_session(user_id)
    assert session.state == StandupState.WAITING_YESTERDAY
    assert session.user_id == user_id


@pytest.mark.asyncio
async def test_session_flow(manager: SessionManager) -> None:
    user_id = 456

    # Start
    manager.start_session(user_id)
    session = manager.get_session(user_id)
    assert session.state == StandupState.WAITING_YESTERDAY

    # Yesterday
    resp, complete = await manager.handle_message(user_id, "Fixed bugs")
    assert resp == "What will you do today?"
    assert not complete
    assert session.state == StandupState.WAITING_TODAY
    assert session.answers["yesterday"] == "Fixed bugs"

    # Today
    resp, complete = await manager.handle_message(user_id, "Write tests")
    assert resp == "Any blockers?"
    assert not complete
    assert session.state == StandupState.WAITING_BLOCKERS
    assert session.answers["today"] == "Write tests"

    # Blockers (Final step) - Mock DB
    with patch("src.session.save_standup", new_callable=AsyncMock) as mock_save:
        resp, complete = await manager.handle_message(user_id, "None")

        assert resp == "Thanks! Your standup has been recorded."
        assert complete
        assert session.state == StandupState.IDLE
        assert session.answers["blockers"] == "None"

        mock_save.assert_awaited_once_with(user_id, "Fixed bugs", "Write tests", "None")


@pytest.mark.asyncio
async def test_handle_message_idle(manager: SessionManager) -> None:
    user_id = 789
    # No session started
    resp, complete = await manager.handle_message(user_id, "Hello")
    assert resp is None
    assert not complete


@pytest.mark.asyncio
async def test_db_failure(manager: SessionManager) -> None:
    user_id = 999
    manager.start_session(user_id)
    await manager.handle_message(user_id, "A1")
    await manager.handle_message(user_id, "A2")

    with patch("src.session.save_standup", side_effect=Exception("DB Error")):
        resp, complete = await manager.handle_message(user_id, "A3")

        assert resp is not None
        assert "An error occurred" in resp
        assert complete
        # My code resets to IDLE on error.
        session = manager.get_session(user_id)
        assert session.state == StandupState.IDLE
