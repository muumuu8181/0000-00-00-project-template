import os
import pytest
from click.testing import CliRunner
from unittest.mock import patch, MagicMock
from src.cli import cli

@pytest.fixture
def runner():
    return CliRunner()

@patch("src.cli.SearchEngine")
@patch("src.cli.DocumentProcessor")
def test_index_command(mock_proc, mock_engine, runner):
    # Setup mocks
    mock_proc.process_directory.return_value = [{'id': '1', 'text': 'test', 'metadata': {'filename': 't.txt'}}]
    mock_engine_instance = MagicMock()
    mock_engine.return_value = mock_engine_instance
    mock_engine_instance.index_documents.return_value = 1

    with runner.isolated_filesystem():
        # Create a dummy directory to pass existence check
        os.mkdir("docs")
        result = runner.invoke(cli, ['index', 'docs'])

        assert result.exit_code == 0
        assert "Successfully indexed 1 documents" in result.output
        mock_proc.process_directory.assert_called_once()
        mock_engine_instance.index_documents.assert_called_once()

@patch("src.cli.SearchEngine")
def test_search_command(mock_engine, runner):
    mock_engine_instance = MagicMock()
    mock_engine.return_value = mock_engine_instance
    mock_engine_instance.search.return_value = [
        {'id': '1', 'text': 'result text', 'metadata': {'filename': 'res.txt'}, 'distance': 0.1}
    ]

    result = runner.invoke(cli, ['search', 'query'])

    assert result.exit_code == 0
    assert "Searching for: 'query'" in result.output
    # Rich table output might be complex, but we can check for substrings
    assert "res.txt" in result.output
    assert "result text" in result.output

@patch("src.cli.SearchEngine")
def test_search_no_results(mock_engine, runner):
    mock_engine_instance = MagicMock()
    mock_engine.return_value = mock_engine_instance
    mock_engine_instance.search.return_value = []

    result = runner.invoke(cli, ['search', 'nothing'])

    assert result.exit_code == 0
    assert "No results found" in result.output
