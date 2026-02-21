from unittest.mock import patch
from click.testing import CliRunner
from src.cli import add, list_examples, search, generate, rate
from src.models import Example


@patch("src.cli.Database")
@patch("src.cli.EmbeddingEngine")
def test_add_command(MockEngine, MockDB):
    runner = CliRunner()

    mock_db_instance = MockDB.return_value
    mock_db_instance.add_example.return_value = 1

    mock_engine_instance = MockEngine.return_value
    mock_engine_instance.encode.return_value = [0.1, 0.2]

    result = runner.invoke(add, ["Input", "Output", "--tag", "test"])

    assert result.exit_code == 0
    assert "Added example with ID: 1" in result.output
    mock_db_instance.add_example.assert_called_once()
    mock_engine_instance.encode.assert_called_with("Input")


@patch("src.cli.Database")
def test_rate_command(MockDB):
    runner = CliRunner()

    mock_db_instance = MockDB.return_value

    result = runner.invoke(rate, ["1", "0.9"])

    assert result.exit_code == 0
    assert "Updated score for example 1 to 0.9" in result.output
    mock_db_instance.update_score.assert_called_with(1, 0.9)


@patch("src.cli.Database")
def test_list_command(MockDB):
    runner = CliRunner()

    mock_db_instance = MockDB.return_value
    mock_db_instance.get_all_examples.return_value = [
        Example(id=1, input_text="In", output_text="Out", tags=["t1"])
    ]

    result = runner.invoke(list_examples)

    assert result.exit_code == 0
    assert "ID: 1" in result.output
    assert "Tags: ['t1']" in result.output


@patch("src.cli.Database")
@patch("src.cli.EmbeddingEngine")
@patch("src.cli.ExampleSelector")
def test_search_command(MockSelector, MockEngine, MockDB):
    runner = CliRunner()

    mock_selector_instance = MockSelector.return_value
    mock_selector_instance.select_best_examples.return_value = [
        Example(id=1, input_text="Match", output_text="Res", score=0.9)
    ]

    result = runner.invoke(search, ["Query", "--k", "1"])

    assert result.exit_code == 0
    assert "ID: 1" in result.output
    assert "Input: Match" in result.output


@patch("src.cli.Database")
@patch("src.cli.EmbeddingEngine")
@patch("src.cli.ExampleSelector")
@patch("src.cli.LLMClient")
def test_generate_command(MockLLM, MockSelector, MockEngine, MockDB):
    runner = CliRunner()

    mock_llm_instance = MockLLM.return_value
    mock_llm_instance.generate_completion.return_value = "Generated Text"

    result = runner.invoke(generate, ["Prompt"])

    assert result.exit_code == 0
    assert "Response" in result.output
    assert "Generated Text" in result.output
