import pytest
from httpx import AsyncClient, ASGITransport
from unittest.mock import AsyncMock, patch, Mock
from llm_cost_tracker.main import app
from llm_cost_tracker.database import get_db
from llm_cost_tracker.service import Service

@pytest.fixture
async def client(session):
    # Override dependency
    app.dependency_overrides[get_db] = lambda: session
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

@pytest.mark.asyncio
async def test_create_project(client):
    response = await client.post("/projects", json={"name": "new-proj", "budget_limit": 5.0})
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "new-proj"
    assert data["budget_limit"] == 5.0

@pytest.mark.asyncio
async def test_openai_proxy_flow(client, session):
    # Create project first
    service = Service(session)
    await service.create_project("proxy-test", 10.0)

    # Mock httpx.AsyncClient used in main.py
    with patch("llm_cost_tracker.main.httpx.AsyncClient") as mock_client_cls:
        mock_instance = AsyncMock()
        mock_client_cls.return_value.__aenter__.return_value = mock_instance

        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "id": "chatcmpl-123",
            "usage": {
                "prompt_tokens": 100,
                "completion_tokens": 50
            },
            "choices": []
        }
        mock_response.content = b'{"id":"chatcmpl-123"}'

        mock_instance.post.return_value = mock_response

        response = await client.post(
            "/v1/chat/completions",
            json={"model": "gpt-4o", "messages": [{"role": "user", "content": "hi"}]},
            headers={"X-Project-Name": "proxy-test", "Authorization": "Bearer sk-test"}
        )

        assert response.status_code == 200

        # Verify cost calculation
        # 100 in ($0.005/1k) = 0.0005
        # 50 out ($0.015/1k) = 0.00075
        # Total = 0.00125

        project = await service.get_project_by_name("proxy-test")
        await session.refresh(project)
        # Check float almost equal
        assert abs(project.current_spend - 0.00125) < 1e-9

@pytest.mark.asyncio
async def test_budget_exceeded(client, session):
    service = Service(session)
    p = await service.create_project("budget-fail", 0.0001)
    p.current_spend = 1.0
    session.add(p)
    await session.commit()

    response = await client.post(
        "/v1/chat/completions",
        json={"model": "gpt-4o", "messages": []},
        headers={"X-Project-Name": "budget-fail", "Authorization": "Bearer sk-test"}
    )
    assert response.status_code == 402

@pytest.mark.asyncio
async def test_streaming_rejected(client, session):
    service = Service(session)
    await service.create_project("stream-test", 10.0)

    response = await client.post(
        "/v1/chat/completions",
        json={"model": "gpt-4o", "messages": [], "stream": True},
        headers={"X-Project-Name": "stream-test", "Authorization": "Bearer sk-test"}
    )
    assert response.status_code == 400
    assert "Streaming is not supported" in response.json()["detail"]
