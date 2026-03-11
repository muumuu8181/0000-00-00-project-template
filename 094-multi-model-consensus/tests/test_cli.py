import os
from unittest.mock import AsyncMock, patch

from click.testing import CliRunner

from src.cli import main
from src.models import LLMResponse


def test_cli_basic_flow():
    runner = CliRunner()

    mock_responses = [
        LLMResponse("model1", "Response 1", 0.5, 0.001),
        LLMResponse("model2", "Response 1", 0.6, 0.002),
        LLMResponse("model3", "Response 2", 0.7, 0.003),
    ]

    with patch("src.cli.query_models", new_callable=AsyncMock) as mock_query:
        mock_query.return_value = mock_responses

        result = runner.invoke(main, ["Test Query"])

        assert result.exit_code == 0
        assert "Model Responses" in result.output
        assert "Response 1" in result.output
        assert "Response 2" in result.output
        assert "Total Cost" in result.output
        assert "Consensus Analysis" in result.output
        assert "Group 1" in result.output


def test_cli_export_csv():
    runner = CliRunner()

    mock_responses = [
        LLMResponse("model1", "Response 1", 0.5, 0.001),
    ]

    with patch("src.cli.query_models", new_callable=AsyncMock) as mock_query:
        mock_query.return_value = mock_responses

        with runner.isolated_filesystem():
            result = runner.invoke(main, ["Test Query", "--export", "output.csv"])

            assert result.exit_code == 0
            assert os.path.exists("output.csv")

            with open("output.csv", "r") as f:
                content = f.read()
                assert "Model,Response,Latency,Cost,Error" in content
                assert "model1,Response 1" in content


def test_cli_error_display():
    runner = CliRunner()

    mock_responses = [
        LLMResponse("model1", "", 0.0, 0.0, "API Error"),
    ]

    with patch("src.cli.query_models", new_callable=AsyncMock) as mock_query:
        mock_query.return_value = mock_responses

        result = runner.invoke(main, ["Test Query"])

        assert result.exit_code == 0
        assert "Error: API Error" in result.output
