import argparse
import asyncio
import os
import sys
from typing import List

from dotenv import load_dotenv

from .engine import BenchmarkRunner
from .models import BenchmarkTask, ModelConfig, ScoringMethod
from .reporting import print_report

# Load env vars
load_dotenv()

SAMPLE_TASKS = [
    BenchmarkTask(
        id="math_1",
        prompt="What is 2 + 2? Reply with just the number.",
        expected_output="4",
        scoring_method=ScoringMethod.EXACT,
    ),
    BenchmarkTask(
        id="capital_france",
        prompt="What is the capital of France?",
        expected_output="Paris",
        scoring_method=ScoringMethod.CONTAINS,
    ),
    BenchmarkTask(
        id="regex_email",
        prompt="Generate a fake email address for John Doe at example.com",
        expected_output="john.doe@example.com",
        regex_pattern=r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
        scoring_method=ScoringMethod.REGEX,
    ),
]


async def run_benchmark(models: List[str]) -> None:
    print(f"Starting benchmark for models: {models}")

    configs = []
    for m in models:
        parts = m.split(":", 1)
        if len(parts) == 2:
            provider, model_name = parts
        else:
            # Default to openai if no provider specified, or try to guess
            provider = "openai"
            model_name = m
            if "claude" in m:
                provider = "anthropic"
            elif "gemini" in m:
                provider = "gemini"

        # Get API key from env
        env_key = f"{provider.upper()}_API_KEY"
        api_key = os.getenv(env_key)

        if not api_key:
            print(
                f"Warning: No API key found for provider '{provider}' "
                f"(checked {env_key}). Skipping."
            )
            continue

        configs.append(
            ModelConfig(provider=provider, model_name=model_name, api_key=api_key)
        )

    if not configs:
        print(
            "No valid model configurations found. Check your .env file and arguments."
        )
        return

    runner = BenchmarkRunner()
    print(f"Running {len(SAMPLE_TASKS)} tasks on {len(configs)} models...")

    results = await runner.run_tasks(SAMPLE_TASKS, configs)
    print_report(results)


def main() -> None:
    parser = argparse.ArgumentParser(description="LLM Benchmark Suite")
    parser.add_argument(
        "--models",
        nargs="+",
        default=["openai:gpt-3.5-turbo"],
        help="List of models to benchmark (format: provider:model_name)",
    )

    args = parser.parse_args()

    try:
        asyncio.run(run_benchmark(args.models))
    except KeyboardInterrupt:
        print("\nBenchmark interrupted.")
    except Exception as e:
        print(f"\nError: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
