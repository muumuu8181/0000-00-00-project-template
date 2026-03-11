import asyncio
import os
import time
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional

from dotenv import load_dotenv

# Load environment variables
load_dotenv()


@dataclass
class LLMResponse:
    model_name: str
    text: str
    latency: float
    cost: float
    error: Optional[str] = None


class LLMModel(ABC):
    @abstractmethod
    async def generate(self, prompt: str) -> LLMResponse:
        pass


class OpenAIModel(LLMModel):
    def __init__(self, model: str = "gpt-4o"):
        self.model = model
        self.api_key = os.getenv("OPENAI_API_KEY")

    async def generate(self, prompt: str) -> LLMResponse:
        if not self.api_key:
            return LLMResponse(self.model, "", 0.0, 0.0, "Missing API Key")

        try:
            import openai

            client = openai.AsyncOpenAI(api_key=self.api_key)
            start_time = time.time()
            response = await client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
            )
            latency = time.time() - start_time
            content = response.choices[0].message.content or ""

            # Simple cost estimation (approximate)
            # GPT-4o: $2.50/1M input, $10.00/1M output
            usage = response.usage
            input_tokens = usage.prompt_tokens if usage else len(prompt) // 4
            output_tokens = usage.completion_tokens if usage else len(content) // 4
            cost = (input_tokens * 2.50 + output_tokens * 10.00) / 1_000_000

            return LLMResponse(self.model, content, latency, cost)
        except Exception as e:
            return LLMResponse(self.model, "", 0.0, 0.0, str(e))


class AnthropicModel(LLMModel):
    def __init__(self, model: str = "claude-3-5-sonnet-20240620"):
        self.model = model
        self.api_key = os.getenv("ANTHROPIC_API_KEY")

    async def generate(self, prompt: str) -> LLMResponse:
        if not self.api_key:
            return LLMResponse(self.model, "", 0.0, 0.0, "Missing API Key")

        try:
            import anthropic

            client = anthropic.AsyncAnthropic(api_key=self.api_key)
            start_time = time.time()
            response = await client.messages.create(
                model=self.model,
                max_tokens=1024,
                messages=[{"role": "user", "content": prompt}],
            )
            latency = time.time() - start_time

            # Extract text from content blocks
            content = ""
            for block in response.content:
                if block.type == "text":
                    content += block.text

            # Simple cost estimation (approximate)
            # Claude 3.5 Sonnet: $3.00/1M input, $15.00/1M output
            usage = response.usage
            input_tokens = usage.input_tokens
            output_tokens = usage.output_tokens
            cost = (input_tokens * 3.00 + output_tokens * 15.00) / 1_000_000

            return LLMResponse(self.model, content, latency, cost)
        except Exception as e:
            return LLMResponse(self.model, "", 0.0, 0.0, str(e))


class GeminiModel(LLMModel):
    def __init__(self, model: str = "gemini-1.5-pro"):
        self.model = model
        self.api_key = os.getenv("GEMINI_API_KEY")

    async def generate(self, prompt: str) -> LLMResponse:
        if not self.api_key:
            return LLMResponse(self.model, "", 0.0, 0.0, "Missing API Key")

        try:
            import google.generativeai as genai

            genai.configure(api_key=self.api_key)  # type: ignore
            model = genai.GenerativeModel(self.model)  # type: ignore

            start_time = time.time()
            # Run in executor because genai library might be synchronous
            loop = asyncio.get_running_loop()
            response = await loop.run_in_executor(
                None, lambda: model.generate_content(prompt)
            )
            latency = time.time() - start_time

            content = response.text

            # Simple cost estimation (approximate)
            # Gemini 1.5 Pro: $3.50/1M input, $10.50/1M output (Example pricing)
            # Usage metadata access depends on version, approximating here
            input_tokens = len(prompt) // 4
            output_tokens = len(content) // 4
            cost = (input_tokens * 3.50 + output_tokens * 10.50) / 1_000_000

            return LLMResponse(self.model, content, latency, cost)
        except Exception as e:
            return LLMResponse(self.model, "", 0.0, 0.0, str(e))
