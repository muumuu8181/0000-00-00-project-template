import pytest
from unittest.mock import patch, AsyncMock, MagicMock
from src.ha_client import HomeAssistantClient

@pytest.mark.asyncio
async def test_get_state_success():
    with patch("aiohttp.ClientSession") as MockSession:
        # Mock Session Context Manager
        mock_session = AsyncMock()
        MockSession.return_value.__aenter__.return_value = mock_session

        # Mock Response Context Manager
        mock_response = AsyncMock()
        mock_response.status = 200
        mock_response.json.return_value = {"state": "on", "attributes": {}}

        # session.get() returns an async context manager, NOT a coroutine
        # So mock_session.get should be a MagicMock (or standard Mock)
        mock_session.get = MagicMock()
        mock_session.get.return_value.__aenter__.return_value = mock_response

        client = HomeAssistantClient("http://localhost:8123", "token")
        state = await client.get_state("sensor.test")

        assert state == {"state": "on", "attributes": {}}
        mock_session.get.assert_called_with(
            "http://localhost:8123/api/states/sensor.test",
            headers={"Authorization": "Bearer token", "Content-Type": "application/json"}
        )

@pytest.mark.asyncio
async def test_get_state_failure():
    with patch("aiohttp.ClientSession") as MockSession:
        mock_session = AsyncMock()
        MockSession.return_value.__aenter__.return_value = mock_session

        mock_response = AsyncMock()
        mock_response.status = 404

        mock_session.get = MagicMock()
        mock_session.get.return_value.__aenter__.return_value = mock_response

        client = HomeAssistantClient("http://localhost:8123", "token")
        state = await client.get_state("sensor.unknown")

        assert state == {}

@pytest.mark.asyncio
async def test_call_service_success():
    with patch("aiohttp.ClientSession") as MockSession:
        mock_session = AsyncMock()
        MockSession.return_value.__aenter__.return_value = mock_session

        mock_response = AsyncMock()
        mock_response.status = 200

        mock_session.post = MagicMock()
        mock_session.post.return_value.__aenter__.return_value = mock_response

        client = HomeAssistantClient("http://localhost:8123", "token")
        success = await client.call_service("switch", "turn_on", {"entity_id": "switch.test"})

        assert success is True
        mock_session.post.assert_called_with(
            "http://localhost:8123/api/services/switch/turn_on",
            headers={"Authorization": "Bearer token", "Content-Type": "application/json"},
            json={"entity_id": "switch.test"}
        )

@pytest.mark.asyncio
async def test_call_service_failure():
    with patch("aiohttp.ClientSession") as MockSession:
        mock_session = AsyncMock()
        MockSession.return_value.__aenter__.return_value = mock_session

        mock_response = AsyncMock()
        mock_response.status = 500

        mock_session.post = MagicMock()
        mock_session.post.return_value.__aenter__.return_value = mock_response

        client = HomeAssistantClient("http://localhost:8123", "token")
        success = await client.call_service("switch", "turn_on")

        assert success is False
