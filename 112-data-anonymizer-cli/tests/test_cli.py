from unittest.mock import patch

from click.testing import CliRunner

from src.cli import cli


def test_cli_help():
    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "Anonymize PII" in result.output


def test_cli_missing_args():
    runner = CliRunner()
    result = runner.invoke(cli, [])
    assert result.exit_code != 0
    assert "Missing argument" in result.output


def test_cli_csv(tmp_path):
    runner = CliRunner()

    # Create input CSV
    input_file = tmp_path / "input.csv"
    input_file.write_text("name,email\nAlice,alice@example.com")

    # Create config
    config_file = tmp_path / "config.yaml"
    config_file.write_text("""
rules:
  - column: email
    action: mask_email
""")

    output_file = tmp_path / "output.csv"

    result = runner.invoke(
        cli, [str(input_file), str(output_file), "--config", str(config_file)]
    )
    assert result.exit_code == 0
    assert output_file.exists()
    content = output_file.read_text()
    assert "a****@example.com" in content
    assert "Alice" in content


def test_cli_json(tmp_path):
    runner = CliRunner()

    # Create input JSON
    input_file = tmp_path / "input.json"
    input_file.write_text('[{"name": "Alice", "email": "alice@example.com"}]')

    # Create config
    config_file = tmp_path / "config.yaml"
    config_file.write_text("""
rules:
  - column: email
    action: mask_email
""")

    output_file = tmp_path / "output.json"

    result = runner.invoke(
        cli, [str(input_file), str(output_file), "--config", str(config_file)]
    )
    assert result.exit_code == 0
    assert output_file.exists()
    content = output_file.read_text()
    assert "a****@example.com" in content


def test_cli_invalid_config(tmp_path):
    runner = CliRunner()
    input_file = tmp_path / "input.csv"
    input_file.touch()
    output_file = tmp_path / "output.csv"
    config_file = tmp_path / "config.yaml"
    config_file.write_text("invalid_yaml: :")

    result = runner.invoke(
        cli, [str(input_file), str(output_file), "--config", str(config_file)]
    )
    assert result.exit_code != 0
    assert "Error loading config" in result.output


def test_cli_invalid_format(tmp_path):
    runner = CliRunner()
    input_file = tmp_path / "input.txt"
    input_file.touch()
    output_file = tmp_path / "output.txt"
    config_file = tmp_path / "config.yaml"
    config_file.write_text("rules: []")

    result = runner.invoke(
        cli, [str(input_file), str(output_file), "--config", str(config_file)]
    )
    assert result.exit_code != 0
    assert "Unknown file extension" in result.output


def test_cli_load_data_error(tmp_path):
    runner = CliRunner()
    input_file = tmp_path / "input.csv"
    input_file.touch()
    output_file = tmp_path / "output.csv"
    config_file = tmp_path / "config.yaml"
    config_file.write_text("rules: []")

    with patch("pandas.read_csv", side_effect=Exception("Read Error")):
        result = runner.invoke(
            cli, [str(input_file), str(output_file), "--config", str(config_file)]
        )
        assert result.exit_code != 0
        assert "Error loading data" in result.output


def test_cli_save_data_error(tmp_path):
    runner = CliRunner()
    input_file = tmp_path / "input.csv"
    input_file.write_text("a,b\n1,2")
    output_file = tmp_path / "output.csv"
    config_file = tmp_path / "config.yaml"
    config_file.write_text("rules: []")

    with patch("pandas.DataFrame.to_csv", side_effect=Exception("Save Error")):
        result = runner.invoke(
            cli, [str(input_file), str(output_file), "--config", str(config_file)]
        )
        assert result.exit_code != 0
        assert "Error saving data" in result.output


def test_cli_unexpected_error(tmp_path):
    runner = CliRunner()
    input_file = tmp_path / "input.csv"
    input_file.write_text("a,b\n1,2")  # Valid CSV
    output_file = tmp_path / "output.csv"
    config_file = tmp_path / "config.yaml"
    config_file.write_text("rules: []")

    # We patch Anonymizer.anonymize to simulate an unexpected error during processing
    # that isn't caught by the specific try/except blocks for loading/saving.
    with patch(
        "src.anonymizer.Anonymizer.anonymize", side_effect=Exception("Unexpected")
    ):
        result = runner.invoke(
            cli, [str(input_file), str(output_file), "--config", str(config_file)]
        )
        assert result.exit_code != 0
        assert "Unexpected error" in result.output
