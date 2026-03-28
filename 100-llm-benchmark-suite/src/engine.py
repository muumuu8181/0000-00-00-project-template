import asyncio
import re
from typing import Dict, List, Type

from .models import BenchmarkResult, BenchmarkTask, ModelConfig, ScoringMethod
from .providers import AnthropicProvider, GeminiProvider, LLMProvider, OpenAIProvider


class BenchmarkRunner:
    def __init__(self) -> None:
        self.providers: Dict[str, Type[LLMProvider]] = {
            "openai": OpenAIProvider,
            "anthropic": AnthropicProvider,
            "gemini": GeminiProvider,
            "google": GeminiProvider,  # Alias
        }

    def _get_provider(self, provider_name: str) -> LLMProvider:
        provider_class = self.providers.get(provider_name.lower())
        if not provider_class:
            raise ValueError(f"Provider {provider_name} not supported")
        return provider_class()

    def score_result(self, task: BenchmarkTask, result: BenchmarkResult) -> float:
        if result.error:
            return 0.0

        method = task.scoring_method
        # Normalizing logic could be more sophisticated
        expected = task.expected_output.strip()
        actual = result.response_text.strip()

        if method == ScoringMethod.EXACT:
            return 1.0 if expected.lower() == actual.lower() else 0.0

        elif method == ScoringMethod.CONTAINS:
            return 1.0 if expected.lower() in actual.lower() else 0.0

        elif method == ScoringMethod.REGEX:
            pattern = task.regex_pattern or task.expected_output
            try:
                return (
                    1.0
                    if re.search(
                        pattern, result.response_text, re.IGNORECASE | re.MULTILINE
                    )
                    else 0.0
                )
            except re.error:
                return 0.0

        elif method == ScoringMethod.CUSTOM:
            # Placeholder for custom logic
            return 0.0

        return 0.0

    async def run_single_task(
        self, task: BenchmarkTask, config: ModelConfig
    ) -> BenchmarkResult:
        try:
            provider = self._get_provider(config.provider)
            result = await provider.generate(task.id, task.prompt, config)

            # Calculate score
            result.score = self.score_result(task, result)
            return result
        except Exception as e:
            # Catching instantiation errors or other unexpected errors
            return BenchmarkResult(
                task_id=task.id,
                model_name=config.model_name,
                response_text="",
                latency_seconds=0.0,
                input_tokens=0,
                output_tokens=0,
                cost_usd=0.0,
                score=0.0,
                error=f"Runner Error: {str(e)}",
            )

    async def run_tasks(
        self, tasks: List[BenchmarkTask], models: List[ModelConfig]
    ) -> List[BenchmarkResult]:
        coroutines = []
        for task in tasks:
            for model_config in models:
                coroutines.append(self.run_single_task(task, model_config))

        # In a real scenario, we might want to limit concurrency with a semaphore
        results = await asyncio.gather(*coroutines)
        return list(results)
