from unittest.mock import patch

from click.testing import CliRunner

from src.cli import cli
from src.models import LLMResponse


def test_cli_success():
    runner = CliRunner()

    mock_responses = [
        LLMResponse("OpenAI", "Hello", 0.5, 0.001),
        LLMResponse("Anthropic", "Hello", 0.6, 0.002),
        LLMResponse("Gemini", "Hi", 0.4, 0.001),
    ]

    # We patch run_queries in src.cli
    with patch("src.cli.run_queries") as mock_run:
        # Define a side effect that returns the responses
        async def mock_coro(prompt):
            return mock_responses

        mock_run.side_effect = mock_coro

        result = runner.invoke(cli, ["--prompt", "Test"])

        assert result.exit_code == 0
        assert "LLM Consensus Analysis" in result.output
        assert "OpenAI" in result.output
        assert "Anthropic" in result.output
        assert "Gemini" in result.output
        assert "Consensus Provider" in result.output


def test_cli_csv_export():
    runner = CliRunner()
    mock_responses = [LLMResponse("OpenAI", "Hello", 0.5, 0.001)]

    with patch("src.cli.run_queries") as mock_run:

        async def mock_coro(prompt):
            return mock_responses

        mock_run.side_effect = mock_coro

        with runner.isolated_filesystem():
            result = runner.invoke(cli, ["--prompt", "Test", "--csv-file", "out.csv"])
            assert result.exit_code == 0
            assert "Results saved to out.csv" in result.output

            with open("out.csv", "r") as f:
                content = f.read()
                expected_header = (
                    "Provider,Status,Latency,Cost,Similarity,Content,Error"
                )
                assert expected_header in content
                assert "OpenAI,Success,0.50,0.001000" in content
