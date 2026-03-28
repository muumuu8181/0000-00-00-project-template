from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from aiohttp import ClientError

from src.ha_client import HomeAssistantClient


@pytest.fixture
def mock_session() -> Any:
    # We mock aiohttp.ClientSession class
    with patch("aiohttp.ClientSession") as mock_cls:
        # The instance returned by ClientSession() context manager
        session_instance = MagicMock()

        # When we do 'async with aiohttp.ClientSession() as session',
        # ClientSession() returns a context manager.
        # mock_cls() returns a MagicMock.
        # We need its __aenter__ to return our session_instance.
        session_cm = AsyncMock()
        session_cm.__aenter__.return_value = session_instance
        mock_cls.return_value = session_cm

        yield session_instance


@pytest.mark.asyncio
async def test_call_service_success(mock_session: Any) -> None:
    client = HomeAssistantClient("http://ha.local:8123", "token123")

    # Configure session.post() to return an async context manager
    # session.post(...) returns a context manager object.
    post_cm = AsyncMock()
    # Its __aenter__ returns the response
    response_mock = AsyncMock()
    # raise_for_status is not async in aiohttp
    response_mock.raise_for_status = MagicMock()
    response_mock.raise_for_status.return_value = None
    response_mock.status = 200
    post_cm.__aenter__.return_value = response_mock

    # session.post should NOT be async (it returns the CM immediately in aiohttp)
    mock_session.post.return_value = post_cm

    await client.call_service("light", "turn_on", {"entity_id": "light.bedroom"})

    mock_session.post.assert_called_once_with(
        "http://ha.local:8123/api/services/light/turn_on",
        json={"entity_id": "light.bedroom"},
    )


@pytest.mark.asyncio
async def test_call_service_failure(mock_session: Any) -> None:
    client = HomeAssistantClient("http://ha.local:8123", "token123")

    # Simulate connection error raised during the request phase
    # session.post(...) returns a CM. __aenter__ raises the error.
    post_cm = AsyncMock()
    post_cm.__aenter__.side_effect = ClientError("Connection refused")
    mock_session.post.return_value = post_cm

    with pytest.raises(Exception, match="Connection error"):
        await client.call_service("light", "turn_on", {})


@pytest.mark.asyncio
async def test_check_api_success(mock_session: Any) -> None:
    client = HomeAssistantClient("http://ha.local:8123", "token123")

    get_cm = AsyncMock()
    response_mock = AsyncMock()
    response_mock.status = 200
    get_cm.__aenter__.return_value = response_mock
    mock_session.get.return_value = get_cm

    assert await client.check_api() is True


@pytest.mark.asyncio
async def test_check_api_failure(mock_session: Any) -> None:
    client = HomeAssistantClient("http://ha.local:8123", "token123")

    get_cm = AsyncMock()
    get_cm.__aenter__.side_effect = Exception("Error")
    mock_session.get.return_value = get_cm

    assert await client.check_api() is False
