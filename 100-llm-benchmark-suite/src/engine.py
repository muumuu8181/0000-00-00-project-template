import asyncio
import logging
import time

from .models import BenchmarkResult, BenchmarkTask, ModelConfig, ModelProvider
from .providers import AnthropicProvider, GeminiProvider, LLMProvider, OpenAIProvider
from .scoring import calculate_score

# Pricing table (USD per 1M tokens) - Simplified
PRICING = {
    "gpt-4o": {"input": 5.0, "output": 15.0},
    "gpt-4-turbo": {"input": 10.0, "output": 30.0},
    "gpt-3.5-turbo": {"input": 0.5, "output": 1.5},
    "claude-3-opus-20240229": {"input": 15.0, "output": 75.0},
    "claude-3-sonnet-20240229": {"input": 3.0, "output": 15.0},
    "claude-3-haiku-20240307": {"input": 0.25, "output": 1.25},
    "gemini-1.5-pro": {"input": 3.5, "output": 10.5},
    "gemini-1.5-flash": {"input": 0.35, "output": 1.05},
}

logger = logging.getLogger(__name__)


class BenchmarkRunner:
    def __init__(self) -> None:
        self.providers: dict[ModelProvider, LLMProvider] = {}

    def _get_provider(self, config: ModelConfig) -> LLMProvider:
        if config.provider in self.providers:
            return self.providers[config.provider]

        provider: LLMProvider
        if config.provider == ModelProvider.OPENAI:
            provider = OpenAIProvider()
        elif config.provider == ModelProvider.ANTHROPIC:
            provider = AnthropicProvider()
        elif config.provider == ModelProvider.GEMINI:
            provider = GeminiProvider()
        else:
            raise ValueError(f"Unsupported provider: {config.provider}")

        self.providers[config.provider] = provider
        return provider

    def _calculate_cost(
        self, model_name: str, input_tokens: int, output_tokens: int
    ) -> float:
        # Default to 0 if model not found
        pricing = PRICING.get(model_name)
        if not pricing:
            # Try partial match or fallback
            return 0.0

        input_cost = (input_tokens / 1_000_000) * pricing["input"]
        output_cost = (output_tokens / 1_000_000) * pricing["output"]
        return input_cost + output_cost

    async def run_task(
        self, task: BenchmarkTask, config: ModelConfig
    ) -> BenchmarkResult:
        provider = self._get_provider(config)
        start_time = time.perf_counter()

        try:
            output, input_tokens, output_tokens = await provider.generate(
                task.prompt, config
            )
            latency = time.perf_counter() - start_time

            score = calculate_score(
                task.scoring_method,
                task.expected_output,
                output,
                **(task.scoring_args or {}),
            )

            cost = self._calculate_cost(config.model_name, input_tokens, output_tokens)

            return BenchmarkResult(
                task_id=task.id,
                config=config,
                raw_output=output,
                latency_seconds=latency,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                total_cost=cost,
                score=score,
            )

        except Exception as e:
            logger.error(f"Error running task {task.id} with {config.model_name}: {e}")
            latency = time.perf_counter() - start_time
            return BenchmarkResult(
                task_id=task.id,
                config=config,
                raw_output="",
                latency_seconds=latency,
                input_tokens=0,
                output_tokens=0,
                total_cost=0.0,
                score=0.0,
                error=str(e),
            )

    async def run_benchmark(
        self, tasks: list[BenchmarkTask], configs: list[ModelConfig]
    ) -> list[BenchmarkResult]:
        results = []
        # Create a list of coroutines
        coroutines = []
        for config in configs:
            for task in tasks:
                coroutines.append(self.run_task(task, config))

        # Run concurrently
        # Note: In a real app, we might want to limit concurrency (semaphore)
        # to avoid rate limits.
        results = await asyncio.gather(*coroutines)
        return list(results)
