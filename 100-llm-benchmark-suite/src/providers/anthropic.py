import os

from anthropic import AsyncAnthropic

from ..models import ModelConfig
from .base import LLMProvider


class AnthropicProvider(LLMProvider):
    """
    Anthropic implementation using the official SDK.
    """

    async def generate(self, prompt: str, config: ModelConfig) -> tuple[str, int, int]:
        api_key = config.api_key or os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise ValueError("Anthropic API key not found in config or environment.")

        client = AsyncAnthropic(api_key=api_key)

        response = await client.messages.create(
            model=config.model_name,
            max_tokens=config.max_tokens or 1000,
            temperature=config.temperature,
            messages=[{"role": "user", "content": prompt}],
        )

        content = ""
        for block in response.content:
            if block.type == "text":
                content += block.text

        usage = response.usage
        input_tokens = usage.input_tokens
        output_tokens = usage.output_tokens

        return content, input_tokens, output_tokens
