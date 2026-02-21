import os
from typing import Generator
from unittest.mock import Mock, patch

import pytest
from anthropic import APIError
from httpx import Request, Response

from src.optimizer import ContextOptimizer


@pytest.fixture
def mock_anthropic() -> Generator[Mock, None, None]:
    with patch("src.optimizer.Anthropic") as mock:
        yield mock

def test_truncate_less_than_limit() -> None:
    optimizer = ContextOptimizer()
    text = "Hello world"
    # Limit > text length (2 tokens)
    truncated = optimizer.truncate(text, 10)
    assert truncated == text

def test_truncate_more_than_limit() -> None:
    optimizer = ContextOptimizer()
    text = "Hello world this is a test"
    # Limit < text length
    # "Hello world" is 2 tokens. "Hello world this" is 3.
    truncated = optimizer.truncate(text, 2)
    assert truncated == "Hello world"

def test_summarize_no_api_key() -> None:
    # Force no env var
    with patch.dict(os.environ, {}, clear=True):
        # Pass no api_key
        optimizer = ContextOptimizer(api_key=None)
        with pytest.raises(ValueError, match="ANTHROPIC_API_KEY is required"):
            optimizer.summarize("some text", 10)

def test_summarize_short_text(mock_anthropic: Mock) -> None:
    # Setup mock
    mock_client = Mock()
    mock_anthropic.return_value = mock_client

    optimizer = ContextOptimizer(api_key="fake")
    text = "Hello"
    # Limit > text length
    summary = optimizer.summarize(text, 100)
    assert summary == text
    # Verify client was NOT called
    mock_client.messages.create.assert_not_called()

def test_summarize_calls_api(mock_anthropic: Mock) -> None:
    # Setup mock
    mock_client = Mock()
    mock_anthropic.return_value = mock_client
    mock_message = Mock()
    mock_message.content = [Mock(type='text', text="Summary")]
    mock_client.messages.create.return_value = mock_message

    optimizer = ContextOptimizer(api_key="fake")
    # "This is a very long text that needs summarization because it exceeds limit."
    # -> ~15 tokens
    text = "This is a very long text that needs summarization because it exceeds limit."
    limit = 5

    result = optimizer.summarize(text, limit)

    assert result == "Summary"
    mock_client.messages.create.assert_called_once()
    call_kwargs = mock_client.messages.create.call_args.kwargs
    assert call_kwargs['max_tokens'] == limit
    assert text in call_kwargs['messages'][0]['content']

def test_summarize_api_error(mock_anthropic: Mock) -> None:
    mock_client = Mock()
    mock_anthropic.return_value = mock_client

    request = Request("POST", "http://test")
    # Response object unused but needed for APIError
    _ = Response(500, request=request)
    error = APIError("Server error", request=request, body={})

    mock_client.messages.create.side_effect = error

    optimizer = ContextOptimizer(api_key="fake")
    text = "Long text..." * 10

    with pytest.raises(RuntimeError, match="Anthropic API error"):
        optimizer.summarize(text, 2)
