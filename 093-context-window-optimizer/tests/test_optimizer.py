from unittest.mock import MagicMock

import pytest

from src.optimizer import ContextOptimizer


def test_truncate(mock_anthropic: MagicMock) -> None:
    optimizer = ContextOptimizer(api_key="fake-key")
    text = "This is a sentence."
    # Token count is 5 for 'This is a sentence.'

    # Limit 2
    truncated = optimizer.truncate(text, 2)
    assert optimizer.token_counter.count_tokens(truncated) == 2
    # Ensure it decodes correctly (might be 'This is')
    assert truncated.startswith("This is")


def test_truncate_within_limit(mock_anthropic: MagicMock) -> None:
    optimizer = ContextOptimizer(api_key="fake-key")
    text = "Short."
    limit = 100
    assert optimizer.truncate(text, limit) == text


def test_summarize(mock_anthropic: MagicMock) -> None:
    optimizer = ContextOptimizer(api_key="fake-key")
    # Make text long enough to trigger summarization
    text = "Word " * 20
    limit = 10

    # Mock return value
    mock_response = MagicMock()
    mock_content_block = MagicMock()
    mock_content_block.text = "Summary."
    mock_response.content = [mock_content_block]

    # We assert optimizer.client is not None
    assert optimizer.client is not None
    optimizer.client.messages.create.return_value = mock_response  # type: ignore

    summary = optimizer.summarize(text, limit)
    assert summary == "Summary."
    optimizer.client.messages.create.assert_called_once()  # type: ignore


def test_summarize_no_api_key() -> None:
    optimizer = ContextOptimizer(api_key=None)
    text = "Word " * 20
    limit = 10
    with pytest.raises(ValueError, match="Anthropic API key is required"):
        optimizer.summarize(text, limit)


def test_summarize_within_limit(mock_anthropic: MagicMock) -> None:
    optimizer = ContextOptimizer(api_key="fake-key")
    text = "Short."
    limit = 100
    # Should not call API
    assert optimizer.summarize(text, limit) == text

    assert optimizer.client is not None
    # We use type ignore because Mock objects dynamic attributes are not fully
    # typed by default without casts
    optimizer.client.messages.create.assert_not_called()  # type: ignore
