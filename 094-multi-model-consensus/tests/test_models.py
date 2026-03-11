import pytest
import sys
from unittest.mock import AsyncMock, MagicMock, patch
from src.models import OpenAIModel, AnthropicModel, GeminiModel


# Mock classes for response structures
class MockOpenAIResponse:
    def __init__(self, content, prompt_tokens, completion_tokens):
        self.choices = [MagicMock(message=MagicMock(content=content))]
        self.usage = MagicMock(
            prompt_tokens=prompt_tokens, completion_tokens=completion_tokens
        )


class MockAnthropicResponse:
    def __init__(self, content, input_tokens, output_tokens):
        self.content = [MagicMock(type="text", text=content)]
        self.usage = MagicMock(input_tokens=input_tokens, output_tokens=output_tokens)


class MockGeminiResponse:
    def __init__(self, text):
        self.text = text


@pytest.mark.asyncio
async def test_openai_model_generate_success():
    mock_openai_module = MagicMock()
    mock_client = MagicMock()
    mock_openai_module.AsyncOpenAI.return_value = mock_client

    mock_response = MockOpenAIResponse("OpenAI Response", 10, 20)
    mock_client.chat.completions.create = AsyncMock(return_value=mock_response)

    with patch.dict(sys.modules, {"openai": mock_openai_module}):
        with patch("os.getenv", return_value="fake-key"):
            model = OpenAIModel()
            response = await model.generate("Hello")

            assert response.model_name == "gpt-4o"
            assert response.text == "OpenAI Response"
            assert response.error is None
            # Cost: (10 * 2.5 + 20 * 10) / 1_000_000 = (25 + 200) / 1M = 225 / 1M = 0.000225
            assert response.cost == 0.000225


@pytest.mark.asyncio
async def test_openai_model_missing_key():
    with patch("os.getenv", return_value=None):
        model = OpenAIModel()
        response = await model.generate("Hello")
        assert response.error == "Missing API Key"


@pytest.mark.asyncio
async def test_anthropic_model_generate_success():
    mock_anthropic_module = MagicMock()
    mock_client = MagicMock()
    mock_anthropic_module.AsyncAnthropic.return_value = mock_client

    mock_response = MockAnthropicResponse("Anthropic Response", 10, 20)
    mock_client.messages.create = AsyncMock(return_value=mock_response)

    with patch.dict(sys.modules, {"anthropic": mock_anthropic_module}):
        with patch("os.getenv", return_value="fake-key"):
            model = AnthropicModel()
            response = await model.generate("Hello")

            assert response.model_name == "claude-3-5-sonnet-20240620"
            assert response.text == "Anthropic Response"
            # Cost: (10 * 3.0 + 20 * 15.0) / 1M = (30 + 300) / 1M = 330 / 1M = 0.000330
            assert response.cost == 0.000330


@pytest.mark.asyncio
async def test_gemini_model_generate_success():
    mock_genai_module = MagicMock()
    mock_model = MagicMock()
    mock_genai_module.GenerativeModel.return_value = mock_model

    mock_response = MockGeminiResponse("Gemini Response")
    # Since run_in_executor calls a synchronous function, we mock it to return the response
    mock_model.generate_content.return_value = mock_response

    with patch.dict(sys.modules, {"google.generativeai": mock_genai_module}):
        with patch("os.getenv", return_value="fake-key"):
            model = GeminiModel()
            response = await model.generate("Hello")

            assert response.model_name == "gemini-1.5-pro"
            assert response.text == "Gemini Response"
            # Cost: 10/4 = 2 input tokens (approx), 15/4 = 3 output tokens (approx)
            # prompt="Hello" (5 chars), content="Gemini Response" (15 chars)
            # input: 5//4 = 1. output: 15//4 = 3.
            # Cost: (1 * 3.5 + 3 * 10.5) / 1M = (3.5 + 31.5) / 1M = 35 / 1M = 0.000035
            assert response.cost == 0.000035


@pytest.mark.asyncio
async def test_model_exception_handling():
    mock_openai_module = MagicMock()
    mock_client = MagicMock()
    mock_openai_module.AsyncOpenAI.return_value = mock_client
    mock_client.chat.completions.create = AsyncMock(side_effect=Exception("API Error"))

    with patch.dict(sys.modules, {"openai": mock_openai_module}):
        with patch("os.getenv", return_value="fake-key"):
            model = OpenAIModel()
            response = await model.generate("Hello")

            assert response.error == "API Error"
            assert response.text == ""
