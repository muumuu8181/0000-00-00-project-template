import abc
import time

from tenacity import retry, stop_after_attempt, wait_exponential

from .models import BenchmarkResult, ModelConfig


class LLMProvider(abc.ABC):
    @abc.abstractmethod
    async def generate(
        self, task_id: str, prompt: str, config: ModelConfig
    ) -> BenchmarkResult:
        pass


class OpenAIProvider(LLMProvider):
    @retry(
        stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    async def generate(
        self, task_id: str, prompt: str, config: ModelConfig
    ) -> BenchmarkResult:
        # Import locally to handle missing packages gracefully
        from openai import AsyncOpenAI

        client = AsyncOpenAI(api_key=config.api_key)
        start_time = time.perf_counter()

        try:
            response = await client.chat.completions.create(
                model=config.model_name,
                messages=[{"role": "user", "content": prompt}],
                temperature=config.temperature,
                max_tokens=config.max_tokens,
            )
            end_time = time.perf_counter()
            latency = end_time - start_time

            content = response.choices[0].message.content or ""
            input_tokens = response.usage.prompt_tokens if response.usage else 0
            output_tokens = response.usage.completion_tokens if response.usage else 0

            # Simple cost calc (approximate for gpt-4o-mini)
            # $0.15 / 1M input, $0.60 / 1M output
            cost = (input_tokens * 0.15 / 1_000_000) + (
                output_tokens * 0.60 / 1_000_000
            )

            return BenchmarkResult(
                task_id=task_id,
                model_name=config.model_name,
                response_text=content,
                latency_seconds=latency,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                cost_usd=cost,
                score=0.0,
            )
        except Exception as e:
            return BenchmarkResult(
                task_id=task_id,
                model_name=config.model_name,
                response_text="",
                latency_seconds=time.perf_counter() - start_time,
                input_tokens=0,
                output_tokens=0,
                cost_usd=0.0,
                score=0.0,
                error=str(e),
            )


class AnthropicProvider(LLMProvider):
    @retry(
        stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    async def generate(
        self, task_id: str, prompt: str, config: ModelConfig
    ) -> BenchmarkResult:
        from anthropic import AsyncAnthropic

        client = AsyncAnthropic(api_key=config.api_key)
        start_time = time.perf_counter()

        try:
            response = await client.messages.create(
                model=config.model_name,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=config.max_tokens,
                temperature=config.temperature,
            )
            end_time = time.perf_counter()
            latency = end_time - start_time

            # Anthropic response content is a list of blocks
            content = ""
            if response.content and len(response.content) > 0:
                block = response.content[0]
                if block.type == "text":
                    content = block.text

            input_tokens = response.usage.input_tokens
            output_tokens = response.usage.output_tokens

            # Pricing (approximate for Claude 3 Haiku)
            # $0.25 / 1M input, $1.25 / 1M output
            cost = (input_tokens * 0.25 / 1_000_000) + (
                output_tokens * 1.25 / 1_000_000
            )

            return BenchmarkResult(
                task_id=task_id,
                model_name=config.model_name,
                response_text=content,
                latency_seconds=latency,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                cost_usd=cost,
                score=0.0,
            )
        except Exception as e:
            return BenchmarkResult(
                task_id=task_id,
                model_name=config.model_name,
                response_text="",
                latency_seconds=time.perf_counter() - start_time,
                input_tokens=0,
                output_tokens=0,
                cost_usd=0.0,
                score=0.0,
                error=str(e),
            )


class GeminiProvider(LLMProvider):
    @retry(
        stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    async def generate(
        self, task_id: str, prompt: str, config: ModelConfig
    ) -> BenchmarkResult:
        import google.generativeai as genai

        if config.api_key:
            genai.configure(api_key=config.api_key)  # type: ignore

        model = genai.GenerativeModel(config.model_name)  # type: ignore
        start_time = time.perf_counter()

        try:
            # Gemini async requires using generation_config
            generation_config = genai.types.GenerationConfig(
                temperature=config.temperature, max_output_tokens=config.max_tokens
            )

            response = await model.generate_content_async(
                prompt, generation_config=generation_config
            )

            end_time = time.perf_counter()
            latency = end_time - start_time

            content = response.text

            # Gemini usage metadata
            input_tokens = 0
            output_tokens = 0
            if response.usage_metadata:
                input_tokens = response.usage_metadata.prompt_token_count
                output_tokens = response.usage_metadata.candidates_token_count

            # Pricing (approximate for Gemini 1.5 Flash)
            # $0.35 / 1M input, $0.70 / 1M output (up to 128k context)
            cost = (input_tokens * 0.35 / 1_000_000) + (
                output_tokens * 0.70 / 1_000_000
            )

            return BenchmarkResult(
                task_id=task_id,
                model_name=config.model_name,
                response_text=content,
                latency_seconds=latency,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                cost_usd=cost,
                score=0.0,
            )
        except Exception as e:
            return BenchmarkResult(
                task_id=task_id,
                model_name=config.model_name,
                response_text="",
                latency_seconds=time.perf_counter() - start_time,
                input_tokens=0,
                output_tokens=0,
                cost_usd=0.0,
                score=0.0,
                error=str(e),
            )
