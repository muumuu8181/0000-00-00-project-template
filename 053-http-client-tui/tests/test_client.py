import json

import httpx
import pytest
import respx
from httpx import Response

from src.client import HTTPClient, HTTPClientError
from src.models import APIRequest

HTTP_OK = 200
HTTP_CREATED = 201


@respx.mock
async def test_client_success(sample_request: APIRequest) -> None:
    """Test successful API request."""
    respx.get("https://api.example.com/test").mock(
        return_value=Response(
            HTTP_OK, json={"key": "value"}, headers={"Content-Type": "application/json"}
        )
    )

    client = HTTPClient()
    response = await client.send(sample_request)

    assert response.status_code == HTTP_OK
    assert json.loads(response.body) == {"key": "value"}
    assert response.url == "https://api.example.com/test"
    assert response.headers["content-type"] == "application/json"


@respx.mock
async def test_client_timeout(sample_request: APIRequest) -> None:
    """Test timeout handling."""
    # respx side effects need to be callable or exceptions
    respx.get("https://api.example.com/test").mock(
        side_effect=httpx.TimeoutException("Timeout")
    )

    client = HTTPClient()
    with pytest.raises(HTTPClientError, match="Request timed out"):
        await client.send(sample_request)


@respx.mock
async def test_client_connection_error(sample_request: APIRequest) -> None:
    """Test connection error handling."""
    respx.get("https://api.example.com/test").mock(
        side_effect=httpx.ConnectError("Connection refused")
    )

    client = HTTPClient()
    with pytest.raises(HTTPClientError, match="Network error occurred"):
        await client.send(sample_request)


@respx.mock
async def test_client_post_request() -> None:
    """Test POST request with body."""
    respx.post("https://api.example.com/post").mock(
        return_value=Response(HTTP_CREATED, json={"id": 1})
    )

    request = APIRequest(
        method="POST",
        url="https://api.example.com/post",
        body='{"name": "test"}',
        headers={"Content-Type": "application/json"},
    )

    client = HTTPClient()
    response = await client.send(request)

    assert response.status_code == HTTP_CREATED
    assert response.method == "POST"


# Env var resolution logic is currently in TUI and uses os.path.expandvars
