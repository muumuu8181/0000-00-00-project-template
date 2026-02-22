
from typing import Any

import pytest
from click.testing import CliRunner

from src.cli import aggregate, cli


@pytest.fixture
def runner() -> CliRunner:
    return CliRunner()


def test_cli_help(runner: CliRunner) -> None:
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "Log Aggregator CLI Tool" in result.output


def test_aggregate_no_sources(runner: CliRunner) -> None:
    # invoking the command directly
    result = runner.invoke(aggregate)
    assert result.exit_code == 0
    assert "No sources specified" in result.output


def test_aggregate_file(runner: CliRunner, sample_log_file: str) -> None:
    result = runner.invoke(
        aggregate, ["--file", sample_log_file, "--format", "console"]
    )
    assert result.exit_code == 0
    assert "Aggregated Logs" in result.output

    # Check for content from sample_log_file
    # Rich table might split "Started application" across lines/columns
    assert "Started" in result.output
    assert "application" in result.output
    assert "Connection" in result.output
    assert "failed" in result.output


def test_aggregate_json_export(
    runner: CliRunner, sample_log_file: str, tmp_path: Any
) -> None:
    output_file = tmp_path / "logs.json"
    result = runner.invoke(
        aggregate,
        ["--file", sample_log_file, "--format", "json", "--output", str(output_file)],
    )
    assert result.exit_code == 0
    assert output_file.exists()
    assert "Successfully exported" in result.output


def test_aggregate_html_export(
    runner: CliRunner, sample_log_file: str, tmp_path: Any
) -> None:
    output_file = tmp_path / "report.html"
    result = runner.invoke(
        aggregate,
        ["--file", sample_log_file, "--format", "html", "--output", str(output_file)],
    )
    assert result.exit_code == 0
    assert output_file.exists()
    assert "Successfully generated report" in result.output


def test_aggregate_filter(runner: CliRunner, sample_log_file: str) -> None:
    result = runner.invoke(aggregate, ["--file", sample_log_file, "--level", "ERROR"])
    assert result.exit_code == 0

    assert "Connection" in result.output
    assert "failed" in result.output

    # INFO log should be filtered out.
    # "Started" is only in the INFO log line.
    assert "Started" not in result.output
