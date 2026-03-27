import os
import sys
from unittest.mock import MagicMock

import pytest
from pytest_mock import MockerFixture

# Ensure src is in path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../src")))


@pytest.fixture
def mock_anthropic(mocker: MockerFixture) -> MagicMock:
    mock_client = MagicMock()
    mock_messages = MagicMock()
    mock_client.messages = mock_messages

    # Mock return value structure
    mock_response = MagicMock()
    mock_content_block = MagicMock()
    mock_content_block.text = "This is a summary."
    mock_response.content = [mock_content_block]
    mock_messages.create.return_value = mock_response

    # Patch Anthropic class
    mocker.patch("src.optimizer.Anthropic", return_value=mock_client)
    return mock_client
