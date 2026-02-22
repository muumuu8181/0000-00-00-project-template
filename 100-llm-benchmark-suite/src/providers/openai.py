import os

from openai import AsyncOpenAI

from ..models import ModelConfig
from .base import LLMProvider


class OpenAIProvider(LLMProvider):
    """
    OpenAI implementation using the official SDK.
    """

    async def generate(self, prompt: str, config: ModelConfig) -> tuple[str, int, int]:
        api_key = config.api_key or os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OpenAI API key not found in config or environment.")

        client = AsyncOpenAI(api_key=api_key)

        response = await client.chat.completions.create(
            model=config.model_name,
            messages=[{"role": "user", "content": prompt}],
            temperature=config.temperature,
            max_tokens=config.max_tokens,
        )

        content = response.choices[0].message.content or ""

        usage = response.usage
        input_tokens = usage.prompt_tokens if usage else 0
        output_tokens = usage.completion_tokens if usage else 0

        return content, input_tokens, output_tokens
