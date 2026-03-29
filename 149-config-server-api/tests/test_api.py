import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_create_and_get_config(client: AsyncClient):
    # Create
    response = await client.post(
        "/configs/my-service/prod", json={"config_data": "key: value"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "my-service"
    assert data["environment"] == "prod"
    assert data["version"] == 1
    assert data["config_data"] == "key: value"

    # Get
    response = await client.get("/configs/my-service/prod")
    assert response.status_code == 200
    data = response.json()
    assert data["version"] == 1
    assert data["config_data"] == "key: value"


@pytest.mark.asyncio
async def test_versioning_and_history(client: AsyncClient):
    # V1
    await client.post("/configs/svc/dev", json={"config_data": "v: 1"})
    # V2
    response = await client.post("/configs/svc/dev", json={"config_data": "v: 2"})
    assert response.json()["version"] == 2

    # History
    response = await client.get("/configs/svc/dev/history")
    assert response.status_code == 200
    history = response.json()["history"]
    assert len(history) == 2
    assert history[0]["version"] == 2
    assert history[1]["version"] == 1


@pytest.mark.asyncio
async def test_rollback(client: AsyncClient):
    # V1
    await client.post("/configs/svc/dev", json={"config_data": "v: 1"})
    # V2
    await client.post("/configs/svc/dev", json={"config_data": "v: 2"})

    # Rollback to V1 -> Creates V3
    response = await client.post("/configs/svc/dev/rollback/1")
    assert response.status_code == 200
    data = response.json()
    assert data["version"] == 3
    assert data["config_data"] == "v: 1"


@pytest.mark.asyncio
async def test_invalid_yaml(client: AsyncClient):
    response = await client.post(
        "/configs/svc/dev", json={"config_data": "{ invalid: json: yaml }"}
    )
    assert response.status_code == 422  # Pydantic validation error


@pytest.mark.asyncio
async def test_not_found(client: AsyncClient):
    response = await client.get("/configs/nonexistent/prod")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_rollback_invalid_version(client: AsyncClient):
    await client.post("/configs/svc/dev", json={"config_data": "v: 1"})
    response = await client.post("/configs/svc/dev/rollback/999")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_sse_endpoint(client: AsyncClient):
    from unittest.mock import patch

    # Mock connect to return a finite async generator to avoid infinite loops
    async def mock_connect(service, env):
        yield "data: test\n\n"

    with patch("src.routers.configs.broadcaster.connect", side_effect=mock_connect):
        async with client.stream("GET", "/configs/svc/dev/events") as response:
            assert response.status_code == 200
            # Just check headers
            assert "text/event-stream" in response.headers["content-type"]

            # Read one chunk to verify content
            async for line in response.aiter_lines():
                if line:
                    assert line == "data: test"
                    break
