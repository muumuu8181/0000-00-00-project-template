from unittest.mock import AsyncMock, MagicMock

import pytest
from pytest_mock import MockerFixture

from src.models import BenchmarkResult, ModelConfig
from src.providers import AnthropicProvider, GeminiProvider, OpenAIProvider


@pytest.mark.asyncio
async def test_openai_provider(
    openai_config: ModelConfig, mocker: MockerFixture
) -> None:
    # Mock Response
    mock_response = MagicMock()
    mock_response.choices = [MagicMock(message=MagicMock(content="Hello World"))]
    mock_response.usage.prompt_tokens = 10
    mock_response.usage.completion_tokens = 5

    mock_create = AsyncMock(return_value=mock_response)

    # Mock Client
    mock_client = MagicMock()
    mock_client.chat.completions.create = mock_create

    # Patch
    mocker.patch("openai.AsyncOpenAI", return_value=mock_client)

    provider = OpenAIProvider()
    result = await provider.generate("test_id", "Say Hello", openai_config)

    assert isinstance(result, BenchmarkResult)
    assert result.response_text == "Hello World"
    assert result.input_tokens == 10
    assert result.output_tokens == 5
    assert result.model_name == "gpt-4o-mini"
    assert result.error is None
    assert result.latency_seconds > 0


@pytest.mark.asyncio
async def test_anthropic_provider(
    anthropic_config: ModelConfig, mocker: MockerFixture
) -> None:
    mock_response = MagicMock()

    mock_content = MagicMock()
    mock_content.type = "text"
    mock_content.text = "Claude Response"

    mock_response.content = [mock_content]
    mock_response.usage.input_tokens = 15
    mock_response.usage.output_tokens = 20

    mock_create = AsyncMock(return_value=mock_response)

    mock_client = MagicMock()
    mock_client.messages.create = mock_create

    mocker.patch("anthropic.AsyncAnthropic", return_value=mock_client)

    provider = AnthropicProvider()
    result = await provider.generate("test_id", "Say Hi", anthropic_config)

    assert result.response_text == "Claude Response"
    assert result.input_tokens == 15
    assert result.output_tokens == 20
    assert result.error is None


@pytest.mark.asyncio
async def test_gemini_provider(
    gemini_config: ModelConfig, mocker: MockerFixture
) -> None:
    mock_response = MagicMock()
    mock_response.text = "Gemini Response"
    mock_response.usage_metadata.prompt_token_count = 8
    mock_response.usage_metadata.candidates_token_count = 12

    mock_model = MagicMock()
    mock_model.generate_content_async = AsyncMock(return_value=mock_response)

    mocker.patch("google.generativeai.GenerativeModel", return_value=mock_model)
    mocker.patch("google.generativeai.configure")

    provider = GeminiProvider()
    result = await provider.generate("test_id", "Say Hi", gemini_config)

    assert result.response_text == "Gemini Response"
    assert result.input_tokens == 8
    assert result.output_tokens == 12
    assert result.error is None
