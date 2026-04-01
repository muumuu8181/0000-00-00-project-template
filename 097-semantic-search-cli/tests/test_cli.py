from typing import Any
from unittest.mock import patch

import pytest
from click.testing import CliRunner

from semantic_search_cli.cli import cli


@pytest.fixture
def runner() -> CliRunner:
    return CliRunner()


@patch("semantic_search_cli.cli.SemanticEngine")
@patch("semantic_search_cli.cli.walk_directory")
@patch("semantic_search_cli.cli.read_file_content")
def test_index_command(
    mock_read_file_content: Any,
    mock_walk_directory: Any,
    mock_semantic_engine: Any,
    runner: CliRunner,
) -> None:
    # Setup mocks
    mock_walk_directory.return_value = ["file1.txt"]
    mock_read_file_content.return_value = "content"

    mock_engine_instance = mock_semantic_engine.return_value

    # Run command
    with runner.isolated_filesystem():
        with open("file1.txt", "w") as f:
            f.write("content")

        result = runner.invoke(cli, ["index", "."])

        # Check output
        assert result.exit_code == 0
        assert "Indexing complete!" in result.output

        # Check calls
        mock_semantic_engine.assert_called()
        mock_engine_instance.index_documents.assert_called()
        mock_read_file_content.assert_called()


@patch("semantic_search_cli.cli.SemanticEngine")
def test_search_command(mock_semantic_engine: Any, runner: CliRunner) -> None:
    # Setup mocks
    mock_engine_instance = mock_semantic_engine.return_value
    mock_engine_instance.search.return_value = [
        {"id": "file1.txt", "score": 0.9, "content": "This is content", "metadata": {}}
    ]

    # Run command
    result = runner.invoke(cli, ["search", "query"])

    # Check output
    assert result.exit_code == 0
    assert "Search Results for 'query'" in result.output
    assert "file1.txt" in result.output
    assert "0.9000" in result.output
    assert "This is content" in result.output


@patch("semantic_search_cli.cli.SemanticEngine")
def test_reset_command(mock_semantic_engine: Any, runner: CliRunner) -> None:
    # Setup mocks
    mock_engine_instance = mock_semantic_engine.return_value

    # Run command with --yes to confirm (or input="y")
    result = runner.invoke(cli, ["reset"], input="y\n")

    # Check output
    assert result.exit_code == 0
    assert "Database cleared." in result.output

    # Check calls
    mock_engine_instance.reset.assert_called()
