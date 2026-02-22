import logging
from unittest.mock import AsyncMock, MagicMock

import pytest
from aiohttp import ClientError, ClientResponse

from http_client.exceptions import MaxRetriesExceededError
from http_client.middleware import LoggingMiddleware, RequestContext, RetryMiddleware
from http_client.types import RequestConfig, RetryConfig


@pytest.fixture
def mock_response():
    response = AsyncMock(spec=ClientResponse)
    response.status = 200
    response.reason = "OK"
    response.release = MagicMock()
    return response


@pytest.fixture
def mock_next(mock_response):
    return AsyncMock(return_value=mock_response)


@pytest.fixture
def context():
    return RequestContext(method="GET", url="http://example.com")


@pytest.mark.asyncio
async def test_logging_middleware(caplog, context, mock_next, mock_response):
    middleware = LoggingMiddleware()

    with caplog.at_level(logging.INFO):
        response = await middleware(context, mock_next)

    assert response == mock_response
    assert "Request: GET http://example.com" in caplog.text
    assert "Response: 200 OK" in caplog.text


@pytest.mark.asyncio
async def test_retry_middleware_success(context, mock_next, mock_response):
    middleware = RetryMiddleware()
    context.kwargs["request_config"] = RequestConfig(retry=RetryConfig(max_retries=3))

    response = await middleware(context, mock_next)

    assert response == mock_response
    assert mock_next.call_count == 1


@pytest.mark.asyncio
async def test_retry_middleware_status_code(context, mock_next, mock_response):
    middleware = RetryMiddleware()
    retry_config = RetryConfig(
        max_retries=2,
        base_delay=0.01,  # Short delay for testing
        retry_codes=frozenset({500}),
    )
    context.kwargs["request_config"] = RequestConfig(retry=retry_config)

    # Configure mock to fail twice then succeed
    fail_response = AsyncMock(spec=ClientResponse)
    fail_response.status = 500
    fail_response.reason = "Server Error"
    fail_response.release = MagicMock()

    mock_next.side_effect = [fail_response, fail_response, mock_response]

    response = await middleware(context, mock_next)

    assert response == mock_response
    assert mock_next.call_count == 3
    assert fail_response.release.call_count == 2


@pytest.mark.asyncio
async def test_retry_middleware_exception(context, mock_next, mock_response):
    middleware = RetryMiddleware()
    retry_config = RetryConfig(max_retries=2, base_delay=0.01)
    context.kwargs["request_config"] = RequestConfig(retry=retry_config)

    mock_next.side_effect = [ClientError("Connection failed"), mock_response]

    response = await middleware(context, mock_next)

    assert response == mock_response
    assert mock_next.call_count == 2


@pytest.mark.asyncio
async def test_retry_middleware_max_retries_exceeded_status(context, mock_next):
    middleware = RetryMiddleware()
    retry_config = RetryConfig(
        max_retries=1, base_delay=0.01, retry_codes=frozenset({500})
    )
    context.kwargs["request_config"] = RequestConfig(retry=retry_config)

    fail_response = AsyncMock(spec=ClientResponse)
    fail_response.status = 500
    fail_response.reason = "Server Error"
    fail_response.release = MagicMock()

    mock_next.return_value = fail_response

    response = await middleware(context, mock_next)

    # It should return the response after retries are exhausted
    assert response == fail_response
    # Initial + 1 retry = 2 calls
    assert mock_next.call_count == 2
    # Only release on intermediate failures, not the final one
    # Wait, retry loop:
    # 1. call -> 500. retries=0. release(). wait. retries=1.
    # 2. call -> 500. retries=1. (>= max). return response.
    # So release() called once.
    assert fail_response.release.call_count == 1


@pytest.mark.asyncio
async def test_retry_middleware_max_retries_exceeded_exception(context, mock_next):
    middleware = RetryMiddleware()
    retry_config = RetryConfig(max_retries=1, base_delay=0.01)
    context.kwargs["request_config"] = RequestConfig(retry=retry_config)

    mock_next.side_effect = ClientError("Fatal")

    with pytest.raises(MaxRetriesExceededError):
        await middleware(context, mock_next)

    assert mock_next.call_count == 2
