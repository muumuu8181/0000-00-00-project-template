from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from src.providers.anthropic import AnthropicProvider
from src.providers.gemini import GeminiProvider
from src.providers.openai import OpenAIProvider


@pytest.mark.asyncio
async def test_openai_provider():
    with patch("src.providers.openai.AsyncOpenAI") as mock_client_cls:
        # Setup mock
        mock_instance = mock_client_cls.return_value
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "I am GPT."
        mock_response.usage.prompt_tokens = 10
        mock_response.usage.completion_tokens = 20

        mock_instance.chat.completions.create = AsyncMock(return_value=mock_response)

        provider = OpenAIProvider()
        response = await provider.generate("Hello")

        assert response.provider == "OpenAI"
        assert response.content == "I am GPT."
        assert response.cost > 0
        assert response.error is None


@pytest.mark.asyncio
async def test_openai_provider_error():
    with patch("src.providers.openai.AsyncOpenAI") as mock_client_cls:
        mock_instance = mock_client_cls.return_value
        mock_instance.chat.completions.create = AsyncMock(
            side_effect=Exception("API Error")
        )

        provider = OpenAIProvider()
        response = await provider.generate("Hello")

        assert response.provider == "OpenAI"
        assert response.content == ""
        assert response.error == "API Error"


@pytest.mark.asyncio
async def test_anthropic_provider():
    with patch("src.providers.anthropic.AsyncAnthropic") as mock_client_cls:
        mock_instance = mock_client_cls.return_value
        mock_response = MagicMock()
        mock_content = MagicMock()
        mock_content.type = "text"  # Set type explicitly
        mock_content.text = "I am Claude."
        mock_response.content = [mock_content]
        mock_response.usage.input_tokens = 10
        mock_response.usage.output_tokens = 20

        mock_instance.messages.create = AsyncMock(return_value=mock_response)

        provider = AnthropicProvider()
        response = await provider.generate("Hello")

        assert response.provider == "Anthropic"
        assert response.content == "I am Claude."
        assert response.cost > 0
        assert response.error is None


@pytest.mark.asyncio
async def test_gemini_provider():
    with patch("src.providers.gemini.genai") as mock_genai:
        mock_model = MagicMock()
        mock_genai.GenerativeModel.return_value = mock_model

        mock_response = MagicMock()
        mock_response.text = "I am Gemini."
        mock_response.usage_metadata.prompt_token_count = 10
        mock_response.usage_metadata.candidates_token_count = 20

        mock_model.generate_content_async = AsyncMock(return_value=mock_response)

        provider = GeminiProvider()
        response = await provider.generate("Hello")

        mock_genai.configure.assert_called()
        assert response.provider == "Gemini"
        assert response.content == "I am Gemini."
        assert response.cost > 0
        assert response.error is None
