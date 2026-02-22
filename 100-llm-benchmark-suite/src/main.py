import argparse
import asyncio
import json
import sys
from typing import Any

from dotenv import load_dotenv

from .engine import BenchmarkRunner
from .models import BenchmarkTask, ModelConfig, ModelProvider, ScoringMethod
from .reporting import export_results_csv, print_results_table

# Load environment variables
load_dotenv()

DEFAULT_TASKS: list[dict[str, Any]] = [
    {
        "id": "1",
        "prompt": "What is the capital of France?",
        "expected_output": "Paris",
        "scoring_method": "exact_match",
        "scoring_args": {"case_sensitive": False},
    },
    {
        "id": "2",
        "prompt": "Extract the XML tag <name>: <name>John Doe</name>",
        "expected_output": "John Doe",
        "scoring_method": "xml_tag_extraction",
        "scoring_args": {"tag_name": "name"},
    },
]


def load_tasks(filepath: str) -> list[BenchmarkTask]:
    try:
        with open(filepath) as f:
            data = json.load(f)

        tasks = []
        for item in data:
            tasks.append(
                BenchmarkTask(
                    id=str(item.get("id")),
                    prompt=item.get("prompt"),
                    expected_output=item.get("expected_output"),
                    scoring_method=ScoringMethod(item.get("scoring_method")),
                    scoring_args=item.get("scoring_args", {}),
                    description=item.get("description"),
                )
            )
        return tasks
    except Exception as e:
        print(f"Error loading tasks from {filepath}: {e}")
        sys.exit(1)


def main() -> None:
    parser = argparse.ArgumentParser(description="LLM Benchmark Suite")
    parser.add_argument("--tasks", type=str, help="Path to JSON file containing tasks")
    parser.add_argument(
        "--models",
        nargs="+",
        default=["openai/gpt-3.5-turbo"],
        help="List of models in format provider/model_name (e.g. openai/gpt-4o)",
    )
    parser.add_argument("--output", type=str, help="Path to save results CSV")

    args = parser.parse_args()

    # Load tasks
    if args.tasks:
        tasks = load_tasks(args.tasks)
    else:
        print("No tasks file provided. Using default sample tasks.")
        tasks = [BenchmarkTask(**t) for t in DEFAULT_TASKS]

    # Parse models
    configs = []
    for model_str in args.models:
        try:
            provider_str, model_name = model_str.split("/", 1)
            provider = ModelProvider(provider_str)
            configs.append(ModelConfig(provider=provider, model_name=model_name))
        except ValueError:
            print(
                f"Invalid model format: {model_str}. "
                "Expected provider/model_name (e.g., openai/gpt-4o)"
            )
            sys.exit(1)

    print(f"Running benchmark on {len(tasks)} tasks against {len(configs)} models...")

    runner = BenchmarkRunner()

    # Run async
    results = asyncio.run(runner.run_benchmark(tasks, configs))

    # Report
    print_results_table(results)

    if args.output:
        export_results_csv(results, args.output)


if __name__ == "__main__":
    main()
