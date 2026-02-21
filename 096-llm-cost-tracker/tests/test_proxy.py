import pytest
from httpx import AsyncClient, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.models import Project, RequestLog


@pytest.mark.asyncio
async def test_proxy_openai_success(
    client: AsyncClient, db_session: AsyncSession, respx_mock: object
) -> None:
    # Mock OpenAI
    respx_mock.post("https://api.openai.com/v1/chat/completions").mock(  # type: ignore
        return_value=Response(
            200,
            json={
                "id": "chatcmpl-123",
                "object": "chat.completion",
                "created": 1677652288,
                "model": "gpt-3.5-turbo-0613",
                "choices": [
                    {
                        "index": 0,
                        "message": {"role": "assistant", "content": "Hello!"},
                        "finish_reason": "stop",
                    }
                ],
                "usage": {
                    "prompt_tokens": 1000,
                    "completion_tokens": 1000,
                    "total_tokens": 2000,
                },
            },
        )
    )

    response = await client.post(
        "/v1/chat/completions",
        json={
            "model": "gpt-3.5-turbo",
            "messages": [{"role": "user", "content": "Hi"}],
        },
        headers={"x-project-id": "proj-test"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["choices"][0]["message"]["content"] == "Hello!"

    # Verify DB
    proj = await db_session.get(Project, "proj-test")
    assert proj is not None
    # 1k input (0.0005) + 1k output (0.0015) = 0.002
    assert proj.current_cost == pytest.approx(0.002, abs=0.0001)

    logs = (await db_session.execute(select(RequestLog))).scalars().all()
    assert len(logs) == 1
    assert logs[0].project_id == "proj-test"
    assert logs[0].provider == "openai"


@pytest.mark.asyncio
async def test_proxy_budget_exceeded(
    client: AsyncClient, db_session: AsyncSession, respx_mock: object
) -> None:
    # Create project with exceeded budget
    proj = Project(id="proj-broke", budget_limit=0.001, current_cost=0.002)
    db_session.add(proj)
    await db_session.commit()

    response = await client.post(
        "/v1/chat/completions",
        json={
            "model": "gpt-3.5-turbo",
            "messages": [{"role": "user", "content": "Hi"}],
        },
        headers={"x-project-id": "proj-broke"},
    )

    assert response.status_code == 403
    assert "exceeded" in response.json()["detail"]


@pytest.mark.asyncio
async def test_proxy_streaming_unsupported(client: AsyncClient) -> None:
    response = await client.post(
        "/v1/chat/completions",
        json={"model": "gpt-3.5-turbo", "messages": [], "stream": True},
        headers={"x-project-id": "proj-stream"},
    )

    assert response.status_code == 400
    assert "Streaming is not supported" in response.json()["detail"]


@pytest.mark.asyncio
async def test_proxy_anthropic_success(
    client: AsyncClient, db_session: AsyncSession, respx_mock: object
) -> None:
    respx_mock.post("https://api.anthropic.com/v1/messages").mock(  # type: ignore
        return_value=Response(
            200,
            json={
                "id": "msg_123",
                "type": "message",
                "role": "assistant",
                "content": [{"type": "text", "text": "Hello Anthropic"}],
                "model": "claude-3-haiku-20240307",
                "usage": {"input_tokens": 1000, "output_tokens": 1000},
            },
        )
    )

    response = await client.post(
        "/v1/messages",
        json={
            "model": "claude-3-haiku-20240307",
            "messages": [{"role": "user", "content": "Hi"}],
        },
        headers={"x-project-id": "proj-ant"},
    )

    assert response.status_code == 200
    assert response.json()["content"][0]["text"] == "Hello Anthropic"

    proj = await db_session.get(Project, "proj-ant")
    assert proj is not None
    # prices.py: haiku: (0.00025, 0.00125) per 1k
    # 1k input = 0.00025
    # 1k output = 0.00125
    # Total = 0.0015
    assert proj.current_cost == pytest.approx(0.0015, abs=0.0001)


@pytest.mark.asyncio
async def test_proxy_invalid_model(client: AsyncClient) -> None:
    response = await client.post(
        "/v1/chat/completions",
        json={"messages": []},
        headers={"x-project-id": "proj-invalid"},
    )
    assert response.status_code == 400
    assert "Model is required" in response.json()["detail"]
