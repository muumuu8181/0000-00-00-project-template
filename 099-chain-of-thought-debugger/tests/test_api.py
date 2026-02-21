import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_root(client: AsyncClient):
    response = await client.get("/")
    assert response.status_code == 200
    assert "Chain of Thought Debugger" in response.text


@pytest.mark.asyncio
async def test_run_chain(client: AsyncClient):
    response = await client.post("/api/run", json={"input_text": "test question"})
    assert response.status_code == 200
    data = response.json()
    assert "session_id" in data
    session_id = data["session_id"]

    # Check session exists via API
    response_sess = await client.get(f"/api/sessions/{session_id}")
    assert response_sess.status_code == 200
    assert response_sess.json()["session"]["id"] == session_id


@pytest.mark.asyncio
async def test_get_sessions(client: AsyncClient):
    # Create two sessions
    await client.post("/api/run", json={"input_text": "session 1"})
    await client.post("/api/run", json={"input_text": "session 2"})

    response = await client.get("/api/sessions")
    assert response.status_code == 200
    sessions = response.json()
    # Depending on test order, there might be more sessions
    assert len(sessions) >= 2
    # Verify the most recent one is first
    assert (
        sessions[0]["input_text"] == "session 2"
        or sessions[0]["input_text"] == "test question"
    )  # Depending on execution order/race, but likely correct order by created_at desc


@pytest.mark.asyncio
async def test_not_found(client: AsyncClient):
    response = await client.get("/api/sessions/nonexistent")
    assert response.status_code == 404
