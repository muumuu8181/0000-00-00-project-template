import pytest
from click.testing import CliRunner

from log_analyzer.cli import main


@pytest.fixture
def runner():
    return CliRunner()


def test_cli_help(runner):
    result = runner.invoke(main, ["--help"])
    assert result.exit_code == 0
    assert "Analyze application log files." in result.output


def test_cli_file_not_found(runner):
    result = runner.invoke(main, ["nonexistent.log"])
    assert result.exit_code != 0
    # Click handles file existence check automatically for Path type if exists=True
    assert "Invalid value for 'LOGFILE'" in result.output


def test_cli_apache_format(runner, tmp_path):
    log_file = tmp_path / "access.log"
    log_file.write_text(
        '127.0.0.1 - - [15/Mar/2023:16:00:00 +0000] "GET /index.html HTTP/1.1" '
        "200 2326",
        encoding="utf-8",
    )

    result = runner.invoke(main, [str(log_file), "--format", "apache"])
    assert result.exit_code == 0
    assert "Log Analyzer" in result.output
    assert "Total Requests:" in result.output
    assert "1" in result.output
    assert "Error Rate:" in result.output
    assert "0.00%" in result.output


def test_cli_json_format(runner, tmp_path):
    log_file = tmp_path / "app.json"
    log_file.write_text(
        '{"timestamp": 1678896000, "method": "GET", "path": "/api/v1/users", '
        '"status": 200, "size": 1024, "time_taken": 0.15}',
        encoding="utf-8",
    )

    result = runner.invoke(main, [str(log_file), "--format", "json"])
    assert result.exit_code == 0
    assert "Total Requests:" in result.output
    assert "1" in result.output


def test_cli_regex_missing_pattern(runner, tmp_path):
    log_file = tmp_path / "custom.log"
    log_file.touch()

    result = runner.invoke(main, [str(log_file), "--format", "regex"])
    # Should print error about missing pattern
    # Click catches usage error and prints it, but returns 0 because we catch it
    # and return without raising/exiting with code
    assert result.exit_code == 0
    assert "Error:" in result.output
    assert "--pattern is required" in result.output


def test_cli_regex_invalid_pattern(runner, tmp_path):
    log_file = tmp_path / "custom.log"
    log_file.touch()

    result = runner.invoke(
        main, [str(log_file), "--format", "regex", "--pattern", "(unclosed"]
    )
    assert "Error:" in result.output
    assert "Invalid regex pattern" in result.output


def test_cli_anomalies(runner, tmp_path):
    log_file = tmp_path / "errors.log"
    # Create 5 logs, 1 error (20%). Threshold 10%.
    logs = []
    for _ in range(4):
        logs.append(
            '{"timestamp": 1678896000, "method": "GET", "path": "/ok", '
            '"status": 200, "size": 0, "time_taken": 0.1}'
        )
    logs.append(
        '{"timestamp": 1678896000, "method": "GET", "path": "/error", '
        '"status": 500, "size": 0, "time_taken": 0.1}'
    )

    log_file.write_text("\n".join(logs), encoding="utf-8")

    result = runner.invoke(
        main, [str(log_file), "--format", "json", "--threshold-error", "10.0"]
    )
    assert result.exit_code == 0
    assert "DETECTED ANOMALIES" in result.output
    assert "High Error Rate" in result.output


def test_cli_no_valid_entries(runner, tmp_path):
    log_file = tmp_path / "empty.log"
    log_file.write_text("invalid line", encoding="utf-8")

    result = runner.invoke(main, [str(log_file), "--format", "json"])
    assert result.exit_code == 0
    assert "No valid log entries found" in result.output
