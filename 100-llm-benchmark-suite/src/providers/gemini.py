import os

import google.generativeai as genai

from ..models import ModelConfig
from .base import LLMProvider


class GeminiProvider(LLMProvider):
    """
    Google Gemini implementation using the official SDK.
    """

    async def generate(self, prompt: str, config: ModelConfig) -> tuple[str, int, int]:
        api_key = config.api_key or os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError(
                "Google Gemini API key not found in config or environment."
            )

        genai.configure(api_key=api_key)  # type: ignore

        generation_config = genai.types.GenerationConfig(
            temperature=config.temperature,
            max_output_tokens=config.max_tokens,
        )

        model = genai.GenerativeModel(config.model_name)  # type: ignore

        # Gemini SDK is mostly synchronous or uses async via executors,
        # but recent versions support async calls directly if documented.
        # Actually, genai.GenerativeModel.generate_content_async exists.

        response = await model.generate_content_async(
            prompt, generation_config=generation_config
        )

        content = response.text

        usage = response.usage_metadata
        input_tokens = usage.prompt_token_count if usage else 0
        output_tokens = usage.candidates_token_count if usage else 0

        return content, input_tokens, output_tokens
