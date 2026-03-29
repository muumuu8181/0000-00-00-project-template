import time

from anthropic import AsyncAnthropic

from ..models import LLMResponse
from .base import LLMProvider


class AnthropicProvider(LLMProvider):
    @property
    def provider_name(self) -> str:
        return "Anthropic"

    @property
    def env_var_name(self) -> str:
        return "ANTHROPIC_API_KEY"

    async def generate(self, prompt: str) -> LLMResponse:
        start_time = time.time()
        if not self.api_key:
            return LLMResponse(
                provider=self.provider_name,
                content="",
                latency=0.0,
                cost=0.0,
                error=f"Missing API Key for {self.provider_name}",
            )

        try:
            client = AsyncAnthropic(api_key=self.api_key)
            model = "claude-3-haiku-20240307"
            response = await client.messages.create(
                model=model,
                max_tokens=1000,
                messages=[{"role": "user", "content": prompt}],
            )

            latency = time.time() - start_time
            # Safely extract text content
            content_parts = []
            if response.content:
                for block in response.content:
                    if block.type == "text":
                        content_parts.append(block.text)
            content = "".join(content_parts)

            # Simple cost estimation for claude-3-haiku
            # Input: $0.25 / 1M, Output: $1.25 / 1M
            usage = response.usage
            input_tokens = usage.input_tokens
            output_tokens = usage.output_tokens
            cost = (input_tokens * 0.25 + output_tokens * 1.25) / 1_000_000

            return LLMResponse(
                provider=self.provider_name,
                content=content,
                latency=latency,
                cost=cost,
            )
        except Exception as e:
            return LLMResponse(
                provider=self.provider_name,
                content="",
                latency=time.time() - start_time,
                cost=0.0,
                error=str(e),
            )
