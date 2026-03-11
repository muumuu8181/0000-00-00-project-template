from unittest.mock import MagicMock

import pytest

from src.models import ModelConfig, ModelProvider


@pytest.fixture
def mock_openai(mocker):
    mock_client = MagicMock()
    mock_completions = MagicMock()

    # Mock return value for chat.completions.create
    mock_response = MagicMock()
    mock_response.choices = [
        MagicMock(message=MagicMock(content="Mocked OpenAI Output"))
    ]
    mock_response.usage = MagicMock(prompt_tokens=10, completion_tokens=20)

    mock_completions.create.return_value = mock_response
    mock_client.chat.completions = mock_completions

    # Patch AsyncOpenAI
    patcher = mocker.patch("src.providers.openai.AsyncOpenAI", return_value=mock_client)
    return patcher


@pytest.fixture
def mock_anthropic(mocker):
    mock_client = MagicMock()
    mock_messages = MagicMock()

    # Mock return value for messages.create
    mock_response = MagicMock()
    mock_content = MagicMock()
    mock_content.type = "text"
    mock_content.text = "Mocked Anthropic Output"
    mock_response.content = [mock_content]
    mock_response.usage = MagicMock(input_tokens=15, output_tokens=25)

    mock_messages.create.return_value = mock_response
    mock_client.messages = mock_messages

    # Patch AsyncAnthropic
    patcher = mocker.patch(
        "src.providers.anthropic.AsyncAnthropic", return_value=mock_client
    )
    return patcher


@pytest.fixture
def mock_gemini(mocker):
    mock_model = MagicMock()

    # Mock return value for generate_content_async
    mock_response = MagicMock()
    mock_response.text = "Mocked Gemini Output"

    # Create usage_metadata object structure
    mock_usage = MagicMock()
    mock_usage.prompt_token_count = 12
    mock_usage.candidates_token_count = 22
    mock_response.usage_metadata = mock_usage

    mock_model.generate_content_async.return_value = mock_response

    # Patch GenerativeModel
    mocker.patch("google.generativeai.GenerativeModel", return_value=mock_model)

    # Mock configure
    mocker.patch("google.generativeai.configure")

    return mock_model


@pytest.fixture
def model_config_openai():
    return ModelConfig(
        provider=ModelProvider.OPENAI, model_name="gpt-3.5-turbo", api_key="sk-test-key"
    )


@pytest.fixture
def model_config_anthropic():
    return ModelConfig(
        provider=ModelProvider.ANTHROPIC,
        model_name="claude-3-sonnet",
        api_key="sk-ant-test-key",
    )


@pytest.fixture
def model_config_gemini():
    return ModelConfig(
        provider=ModelProvider.GEMINI,
        model_name="gemini-1.5-pro",
        api_key="google-test-key",
    )
