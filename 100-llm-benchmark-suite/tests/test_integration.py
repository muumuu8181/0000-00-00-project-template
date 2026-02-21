from unittest.mock import AsyncMock, MagicMock

import pytest
from pytest_mock import MockerFixture

from src.engine import BenchmarkRunner
from src.models import BenchmarkResult, BenchmarkTask, ModelConfig, ScoringMethod


@pytest.mark.asyncio
async def test_full_benchmark_flow(
    openai_config: ModelConfig, anthropic_config: ModelConfig, mocker: MockerFixture
) -> None:
    runner = BenchmarkRunner()

    # Mock providers
    mock_openai = MagicMock()
    mock_openai.generate = AsyncMock(
        return_value=BenchmarkResult(
            task_id="math_1",
            model_name="gpt-4o-mini",
            response_text="4",
            latency_seconds=0.1,
            input_tokens=10,
            output_tokens=1,
            cost_usd=0.001,
            score=0,
        )
    )

    mock_anthropic = MagicMock()
    mock_anthropic.generate = AsyncMock(
        return_value=BenchmarkResult(
            task_id="math_1",
            model_name="claude-3-haiku",
            response_text="The answer is 4",
            latency_seconds=0.2,
            input_tokens=10,
            output_tokens=5,
            cost_usd=0.002,
            score=0,
        )
    )

    def get_provider_side_effect(name: str) -> MagicMock:
        if name == "openai":
            return mock_openai
        elif name == "anthropic":
            return mock_anthropic
        return MagicMock()

    mocker.patch.object(runner, "_get_provider", side_effect=get_provider_side_effect)

    task = BenchmarkTask(
        id="math_1",
        prompt="2+2",
        expected_output="4",
        scoring_method=ScoringMethod.CONTAINS,
    )

    results = await runner.run_tasks([task], [openai_config, anthropic_config])

    assert len(results) == 2

    openai_res = next(r for r in results if r.model_name == "gpt-4o-mini")
    anthropic_res = next(r for r in results if r.model_name == "claude-3-haiku")

    assert openai_res.score == 1.0  # "4" contains "4"
    assert anthropic_res.score == 1.0  # "The answer is 4" contains "4"
