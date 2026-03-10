from pathlib import Path

from typer.testing import CliRunner

from src.cli import app

runner = CliRunner()


def test_init_command(tmp_path: Path) -> None:
    result = runner.invoke(app, ["init", "--output-dir", str(tmp_path)])
    assert result.exit_code == 0
    assert (tmp_path / "env_schema.json").exists()
    assert (tmp_path / ".env.example").exists()

def test_validate_command_no_issues(tmp_path: Path) -> None:
    # Setup files
    schema = '{"FOO": {"type": "string"}}'
    env = "FOO=bar"

    (tmp_path / "schema.json").write_text(schema)
    (tmp_path / ".env").write_text(env)

    result = runner.invoke(
        app,
        ["validate", str(tmp_path / ".env"), "--schema", str(tmp_path / "schema.json")],
    )
    assert result.exit_code == 0
    assert "No issues" in result.stdout
    assert "found" in result.stdout


def test_validate_command_with_issues(tmp_path: Path) -> None:
    schema = '{"FOO": {"type": "int"}}'
    env = "FOO=bar"

    (tmp_path / "schema.json").write_text(schema)
    (tmp_path / ".env").write_text(env)

    result = runner.invoke(
        app,
        ["validate", str(tmp_path / ".env"), "--schema", str(tmp_path / "schema.json")],
    )
    assert result.exit_code == 1
    assert "Issues in" in result.stdout
    assert "type" in result.stdout

def test_validate_no_schema_warning(tmp_path: Path) -> None:
    env = "FOO=bar"
    (tmp_path / ".env").write_text(env)

    result = runner.invoke(app, ["validate", str(tmp_path / ".env")])
    assert result.exit_code == 0
    assert "Warning: No schema or example file provided" in result.stdout
