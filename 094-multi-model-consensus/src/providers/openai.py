import time

from openai import AsyncOpenAI

from ..models import LLMResponse
from .base import LLMProvider


class OpenAIProvider(LLMProvider):
    @property
    def provider_name(self) -> str:
        return "OpenAI"

    @property
    def env_var_name(self) -> str:
        return "OPENAI_API_KEY"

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
            client = AsyncOpenAI(api_key=self.api_key)
            # using gpt-4o-mini as it's cheap and fast
            model = "gpt-4o-mini"
            response = await client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=1000,
            )

            latency = time.time() - start_time
            content = response.choices[0].message.content or ""

            # Simple cost estimation for gpt-4o-mini
            # Input: $0.15 / 1M tokens, Output: $0.60 / 1M tokens
            usage = response.usage
            input_tokens = usage.prompt_tokens if usage else 0
            output_tokens = usage.completion_tokens if usage else 0
            cost = (input_tokens * 0.15 + output_tokens * 0.60) / 1_000_000

            return LLMResponse(
                provider=self.provider_name, content=content, latency=latency, cost=cost
            )
        except Exception as e:
            return LLMResponse(
                provider=self.provider_name,
                content="",
                latency=time.time() - start_time,
                cost=0.0,
                error=str(e),
            )
