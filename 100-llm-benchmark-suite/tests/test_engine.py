from unittest.mock import AsyncMock, MagicMock

import pytest
from pytest_mock import MockerFixture

from src.engine import BenchmarkRunner
from src.models import BenchmarkResult, BenchmarkTask, ModelConfig, ScoringMethod


def test_score_result_exact(exact_match_task: BenchmarkTask) -> None:
    runner = BenchmarkRunner()
    result = BenchmarkResult(
        task_id="test_1",
        model_name="m",
        response_text="Hello",
        latency_seconds=1,
        input_tokens=1,
        output_tokens=1,
        cost_usd=0,
        score=0,
    )
    assert runner.score_result(exact_match_task, result) == 1.0

    result.response_text = "Hi"
    assert runner.score_result(exact_match_task, result) == 0.0


def test_score_result_contains(contains_task: BenchmarkTask) -> None:
    runner = BenchmarkRunner()
    result = BenchmarkResult(
        task_id="test_2",
        model_name="m",
        response_text="There is a cat here",
        latency_seconds=1,
        input_tokens=1,
        output_tokens=1,
        cost_usd=0,
        score=0,
    )
    assert runner.score_result(contains_task, result) == 1.0

    result.response_text = "dog"
    assert runner.score_result(contains_task, result) == 0.0


def test_score_result_regex(regex_task: BenchmarkTask) -> None:
    runner = BenchmarkRunner()
    result = BenchmarkResult(
        task_id="test_3",
        model_name="m",
        response_text="Contact me at test@example.com please",
        latency_seconds=1,
        input_tokens=1,
        output_tokens=1,
        cost_usd=0,
        score=0,
    )
    assert runner.score_result(regex_task, result) == 1.0

    result.response_text = "no email here"
    assert runner.score_result(regex_task, result) == 0.0


@pytest.mark.asyncio
async def test_run_tasks(openai_config: ModelConfig, mocker: MockerFixture) -> None:
    runner = BenchmarkRunner()

    # Mock _get_provider to return a mock provider
    mock_provider = MagicMock()
    mock_provider.generate = AsyncMock(
        return_value=BenchmarkResult(
            task_id="t1",
            model_name="gpt-4o-mini",
            response_text="Hello",
            latency_seconds=0.1,
            input_tokens=10,
            output_tokens=5,
            cost_usd=0.001,
            score=0,
        )
    )

    mocker.patch.object(runner, "_get_provider", return_value=mock_provider)

    task = MagicMock()
    task.id = "t1"
    task.prompt = "p"
    task.scoring_method = ScoringMethod.EXACT
    task.expected_output = "Hello"

    results = await runner.run_tasks([task], [openai_config])

    assert len(results) == 1
    assert results[0].score == 1.0
    assert results[0].model_name == "gpt-4o-mini"
