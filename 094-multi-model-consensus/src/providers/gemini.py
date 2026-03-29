import time

import google.generativeai as genai

from ..models import LLMResponse
from .base import LLMProvider


class GeminiProvider(LLMProvider):
    @property
    def provider_name(self) -> str:
        return "Gemini"

    @property
    def env_var_name(self) -> str:
        return "GEMINI_API_KEY"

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
            genai.configure(api_key=self.api_key)  # type: ignore
            model = genai.GenerativeModel("gemini-1.5-flash")  # type: ignore
            response = await model.generate_content_async(prompt)

            latency = time.time() - start_time
            content = response.text

            # Simple cost estimation for gemini-1.5-flash
            # Input: $0.35 / 1M input, Output: $0.70 / 1M output
            usage = response.usage_metadata
            input_tokens = usage.prompt_token_count if usage else 0
            output_tokens = usage.candidates_token_count if usage else 0
            cost = (input_tokens * 0.35 + output_tokens * 0.70) / 1_000_000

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
