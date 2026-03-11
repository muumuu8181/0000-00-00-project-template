from unittest.mock import AsyncMock, MagicMock

import pytest

from src.providers import AnthropicProvider, GeminiProvider, OpenAIProvider


@pytest.mark.asyncio
async def test_openai_generate(mocker, model_config_openai):
    # Setup mock
    mock_client_instance = AsyncMock()
    mock_completions = MagicMock()
    mock_create = AsyncMock()

    # Mock response structure
    mock_response = MagicMock()
    mock_choice = MagicMock()
    mock_message = MagicMock()
    mock_message.content = "OpenAI Answer"
    mock_choice.message = mock_message
    mock_response.choices = [mock_choice]

    mock_usage = MagicMock()
    mock_usage.prompt_tokens = 10
    mock_usage.completion_tokens = 20
    mock_response.usage = mock_usage

    mock_create.return_value = mock_response
    mock_completions.create = mock_create
    mock_client_instance.chat.completions = mock_completions

    # Patch AsyncOpenAI constructor to return our mock instance
    mocker.patch("src.providers.openai.AsyncOpenAI", return_value=mock_client_instance)

    provider = OpenAIProvider()
    content, in_tok, out_tok = await provider.generate("Hello", model_config_openai)

    assert content == "OpenAI Answer"
    assert in_tok == 10
    assert out_tok == 20

    mock_create.assert_called_once()
    call_args = mock_create.call_args
    assert call_args.kwargs["model"] == "gpt-3.5-turbo"
    assert call_args.kwargs["messages"][0]["content"] == "Hello"


@pytest.mark.asyncio
async def test_anthropic_generate(mocker, model_config_anthropic):
    # Setup mock
    mock_client_instance = AsyncMock()
    mock_messages = MagicMock()
    mock_create = AsyncMock()

    # Mock response structure
    mock_response = MagicMock()
    mock_block = MagicMock()
    mock_block.type = "text"
    mock_block.text = "Anthropic Answer"
    mock_response.content = [mock_block]

    mock_usage = MagicMock()
    mock_usage.input_tokens = 15
    mock_usage.output_tokens = 25
    mock_response.usage = mock_usage

    mock_create.return_value = mock_response
    mock_messages.create = mock_create
    mock_client_instance.messages = mock_messages

    # Patch AsyncAnthropic constructor
    mocker.patch(
        "src.providers.anthropic.AsyncAnthropic", return_value=mock_client_instance
    )

    provider = AnthropicProvider()
    content, in_tok, out_tok = await provider.generate("Hello", model_config_anthropic)

    assert content == "Anthropic Answer"
    assert in_tok == 15
    assert out_tok == 25

    mock_create.assert_called_once()
    assert mock_create.call_args.kwargs["model"] == "claude-3-sonnet"


@pytest.mark.asyncio
async def test_gemini_generate(mocker, model_config_gemini):
    # Setup mock
    mock_model_instance = MagicMock()
    mock_generate_async = AsyncMock()

    # Mock response structure
    mock_response = MagicMock()
    mock_response.text = "Gemini Answer"

    mock_usage = MagicMock()
    mock_usage.prompt_token_count = 12
    mock_usage.candidates_token_count = 22
    mock_response.usage_metadata = mock_usage

    mock_generate_async.return_value = mock_response
    mock_model_instance.generate_content_async = mock_generate_async

    # Patch GenerativeModel constructor
    mocker.patch(
        "google.generativeai.GenerativeModel", return_value=mock_model_instance
    )
    mocker.patch("google.generativeai.configure")

    provider = GeminiProvider()
    content, in_tok, out_tok = await provider.generate("Hello", model_config_gemini)

    assert content == "Gemini Answer"
    assert in_tok == 12
    assert out_tok == 22

    mock_generate_async.assert_called_once()
