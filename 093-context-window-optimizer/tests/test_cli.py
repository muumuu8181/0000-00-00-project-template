from pathlib import Path
from unittest.mock import patch

import pytest
from click.testing import CliRunner

from src.cli import cli


@pytest.fixture
def runner() -> CliRunner:
    return CliRunner()

def test_analyze_help(runner: CliRunner) -> None:
    result = runner.invoke(cli, ["analyze", "--help"])
    assert result.exit_code == 0
    assert "Analyze token count" in result.output

def test_analyze_text(runner: CliRunner) -> None:
    result = runner.invoke(cli, ["analyze", "Hello world"])
    assert result.exit_code == 0
    assert "Token Count" in result.output
    # "Hello" + " world" = 2 tokens
    assert "2" in result.output

def test_optimize_truncate(runner: CliRunner) -> None:
    # Mock ContextOptimizer to return specific result
    with patch("src.cli.ContextOptimizer") as MockOptimizer:
        instance = MockOptimizer.return_value
        instance.truncate.return_value = "Truncated"

        # Mock TokenCounter for consistent counting in CLI output
        with patch("src.cli.TokenCounter") as MockCounter:
            counter_instance = MockCounter.return_value
            counter_instance.count.return_value = 10

            result = runner.invoke(
                cli,
                ["optimize", "--strategy", "truncate", "--limit", "5", "Some text"]
            )

            assert result.exit_code == 0
            assert "Optimized Text" in result.output
            assert "Truncated" in result.output
            instance.truncate.assert_called_with("Some text", 5)

def test_optimize_summarize(runner: CliRunner) -> None:
    with patch("src.cli.ContextOptimizer") as MockOptimizer:
        instance = MockOptimizer.return_value
        instance.summarize.return_value = "Summary"

        with patch("src.cli.TokenCounter") as MockCounter:
            counter_instance = MockCounter.return_value
            counter_instance.count.return_value = 5

            result = runner.invoke(
                cli,
                ["optimize", "--strategy", "summarize", "--limit", "10", "Long text"]
            )

            assert result.exit_code == 0
            assert "Summary" in result.output
            instance.summarize.assert_called_with("Long text", 10)

def test_file_input(runner: CliRunner, tmp_path: Path) -> None:
    f = tmp_path / "test.txt"
    f.write_text("File content", encoding="utf-8")

    result = runner.invoke(cli, ["analyze", "--file", str(f)])
    assert result.exit_code == 0
    assert "Character Count" in result.output
    # "File content" -> 2 tokens ("File", " content")
    assert "2" in result.output
