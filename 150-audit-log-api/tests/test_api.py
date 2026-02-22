import pytest
from httpx import AsyncClient

# We need to mark async tests
pytestmark = pytest.mark.asyncio


async def test_create_log(client: AsyncClient):
    response = await client.post(
        "/logs",
        json={
            "actor": "user1",
            "action": "login",
            "resource": "system",
            "details": {"ip": "127.0.0.1"},
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["actor"] == "user1"
    assert data["previous_hash"] == "0" * 64
    assert len(data["current_hash"]) == 64


async def test_create_multiple_logs_chaining(client: AsyncClient):
    # Log 1
    resp1 = await client.post(
        "/logs", json={"actor": "user1", "action": "read", "resource": "file1"}
    )
    data1 = resp1.json()

    # Log 2
    resp2 = await client.post(
        "/logs", json={"actor": "user1", "action": "write", "resource": "file1"}
    )
    data2 = resp2.json()

    assert data2["previous_hash"] == data1["current_hash"]


async def test_get_logs_filtering(client: AsyncClient):
    # Setup data
    await client.post(
        "/logs", json={"actor": "alice", "action": "login", "resource": "app"}
    )
    await client.post(
        "/logs", json={"actor": "bob", "action": "login", "resource": "app"}
    )
    await client.post(
        "/logs", json={"actor": "alice", "action": "logout", "resource": "app"}
    )

    # Filter by actor alice
    resp = await client.get("/logs?actor=alice")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2
    assert all(d["actor"] == "alice" for d in data)

    # Filter by resource app
    resp = await client.get("/logs?resource=app")
    assert len(resp.json()) == 3


async def test_export_csv(client: AsyncClient):
    await client.post(
        "/logs", json={"actor": "alice", "action": "test", "resource": "csv"}
    )

    resp = await client.get("/export")
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "text/csv; charset=utf-8"

    content = resp.text
    lines = content.strip().split("\n")
    assert len(lines) >= 2  # Header + 1 row
    assert "alice" in lines[1]
    assert "test" in lines[1]
    assert "csv" in lines[1]


async def test_invalid_input(client: AsyncClient):
    # Missing required field
    resp = await client.post("/logs", json={"actor": "bad"})
    assert resp.status_code == 422


async def test_empty_logs(client: AsyncClient):
    resp = await client.get("/logs")
    assert resp.status_code == 200
    assert resp.json() == []
