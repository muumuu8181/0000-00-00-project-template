from unittest.mock import AsyncMock

import pytest

from src.engine import BenchmarkRunner
from src.models import BenchmarkTask, ModelConfig, ModelProvider, ScoringMethod


@pytest.mark.asyncio
async def test_run_task(mocker):
    # Setup runner
    runner = BenchmarkRunner()

    # Mock provider
    mock_provider = AsyncMock()
    mock_provider.generate.return_value = ("Paris", 10, 5)

    # Inject mock provider
    runner.providers[ModelProvider.OPENAI] = mock_provider

    # Task and Config
    task = BenchmarkTask(
        id="1",
        prompt="Capital of France?",
        expected_output="Paris",
        scoring_method=ScoringMethod.EXACT_MATCH,
    )
    config = ModelConfig(provider=ModelProvider.OPENAI, model_name="gpt-3.5-turbo")

    # Run
    result = await runner.run_task(task, config)

    assert result.task_id == "1"
    assert result.score == 1.0
    assert result.raw_output == "Paris"
    assert result.total_cost > 0
    assert result.config.provider == ModelProvider.OPENAI


@pytest.mark.asyncio
async def test_run_benchmark(mocker):
    runner = BenchmarkRunner()

    mock_provider = AsyncMock()
    mock_provider.generate.return_value = ("Paris", 10, 5)
    runner.providers[ModelProvider.OPENAI] = mock_provider

    tasks = [
        BenchmarkTask(
            id="1",
            prompt="A",
            expected_output="Paris",
            scoring_method=ScoringMethod.EXACT_MATCH,
        ),
        BenchmarkTask(
            id="2",
            prompt="B",
            expected_output="Paris",
            scoring_method=ScoringMethod.EXACT_MATCH,
        ),
    ]
    configs = [ModelConfig(provider=ModelProvider.OPENAI, model_name="gpt-3.5-turbo")]

    results = await runner.run_benchmark(tasks, configs)

    assert len(results) == 2
    assert results[0].score == 1.0
    assert results[1].score == 1.0


@pytest.mark.asyncio
async def test_run_task_failure(mocker):
    runner = BenchmarkRunner()

    mock_provider = AsyncMock()
    mock_provider.generate.side_effect = Exception("API Error")
    runner.providers[ModelProvider.OPENAI] = mock_provider

    task = BenchmarkTask(
        id="1",
        prompt="A",
        expected_output="B",
        scoring_method=ScoringMethod.EXACT_MATCH,
    )
    config = ModelConfig(provider=ModelProvider.OPENAI, model_name="gpt-3.5-turbo")

    result = await runner.run_task(task, config)

    assert result.error == "API Error"
    assert result.score == 0.0
