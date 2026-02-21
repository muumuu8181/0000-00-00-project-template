from click.testing import CliRunner
from pytest_mock import MockerFixture

from src.cli import cli


def test_cli_count_text() -> None:
    runner = CliRunner()
    result = runner.invoke(cli, ["count", "--text", "Hello"])
    assert result.exit_code == 0
    assert "Token Count:" in result.output


def test_cli_optimize_truncate() -> None:
    runner = CliRunner()
    result = runner.invoke(
        cli,
        ["optimize", "--text", "Hello world", "--limit", "1", "--strategy", "truncate"],
    )
    assert result.exit_code == 0
    assert "Optimized Text" in result.output
    # Expect truncation
    assert "Hello" in result.output


def test_cli_optimize_summarize_mock(mocker: MockerFixture) -> None:
    # Mock ContextOptimizer
    mock_optimizer = mocker.patch("src.cli.ContextOptimizer")
    mock_optimizer_instance = mock_optimizer.return_value
    mock_optimizer_instance.summarize.return_value = "Summary."
    mock_optimizer_instance.token_counter.count_tokens.return_value = 2

    runner = CliRunner()
    result = runner.invoke(
        cli,
        ["optimize", "--text", "Long text", "--limit", "5", "--strategy", "summarize"],
    )
    assert result.exit_code == 0
    assert "Summary." in result.output
    mock_optimizer_instance.summarize.assert_called_with("Long text", 5)


def test_cli_missing_args() -> None:
    runner = CliRunner()
    result = runner.invoke(cli, ["count"])
    assert "Error: Please provide either --text or --file." in result.output
