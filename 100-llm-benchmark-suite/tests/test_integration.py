import json
import sys
from unittest.mock import AsyncMock, patch

import pytest

from src.main import main
from src.models import BenchmarkResult, ModelConfig, ModelProvider

# Mock results to return from run_benchmark
MOCK_RESULTS = [
    BenchmarkResult(
        task_id="1",
        config=ModelConfig(provider=ModelProvider.OPENAI, model_name="gpt-3.5-turbo"),
        raw_output="Test Output",
        latency_seconds=0.5,
        input_tokens=10,
        output_tokens=10,
        total_cost=0.001,
        score=1.0,
    )
]


@pytest.fixture
def mock_runner_class(mocker):
    # Mock the BenchmarkRunner class
    mock_class = mocker.patch("src.main.BenchmarkRunner")
    mock_instance = mock_class.return_value

    # Mock run_benchmark method
    mock_instance.run_benchmark = AsyncMock(return_value=MOCK_RESULTS)

    return mock_class, mock_instance


def test_main_default(mock_runner_class, capsys):
    mock_class, mock_instance = mock_runner_class

    # Simulate CLI args
    with patch.object(sys, "argv", ["main.py", "--models", "openai/gpt-3.5-turbo"]):
        main()

    captured = capsys.readouterr()
    # Check output
    assert "Running benchmark" in captured.out
    assert "gpt-3.5-turbo" in captured.out

    # Verify run_benchmark was called
    mock_instance.run_benchmark.assert_called_once()

    # Verify arguments
    call_args = mock_instance.run_benchmark.call_args
    tasks, configs = call_args[0]
    assert len(tasks) == 2  # DEFAULT_TASKS has 2
    assert len(configs) == 1
    assert configs[0].provider == ModelProvider.OPENAI
    assert configs[0].model_name == "gpt-3.5-turbo"


def test_main_with_tasks_file(mock_runner_class, tmp_path, capsys):
    mock_class, mock_instance = mock_runner_class

    # Create tasks file
    tasks_file = tmp_path / "tasks.json"
    tasks_content = [
        {
            "id": "test1",
            "prompt": "Hi",
            "expected_output": "Hi",
            "scoring_method": "exact_match",
        }
    ]
    tasks_file.write_text(json.dumps(tasks_content))

    with patch.object(
        sys,
        "argv",
        [
            "main.py",
            "--tasks",
            str(tasks_file),
            "--models",
            "anthropic/claude-3-sonnet",
        ],
    ):
        main()

    mock_instance.run_benchmark.assert_called_once()
    call_args = mock_instance.run_benchmark.call_args
    tasks, configs = call_args[0]

    assert len(tasks) == 1
    assert tasks[0].id == "test1"
    assert configs[0].provider == ModelProvider.ANTHROPIC


def test_main_invalid_model(capsys):
    with patch.object(sys, "argv", ["main.py", "--models", "invalid-format"]):
        with pytest.raises(SystemExit):
            main()

    captured = capsys.readouterr()
    assert "Invalid model format" in captured.out
