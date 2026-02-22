from pathlib import Path

import typer
from typer.testing import CliRunner

from markdown_lint_cli.main import main

runner = CliRunner()
app = typer.Typer()
app.command()(main)

def test_cli_help() -> None:
    result = runner.invoke(app, ["--help"])
    assert result.exit_code == 0
    assert "Lint Markdown files" in result.output

def test_cli_no_files() -> None:
    # If no files, Typer usually shows error "Missing argument 'PATHS...'"
    # unless I configured it to be optional.
    # In main.py: paths: List[Path] = typer.Argument(..., exists=True)
    # So it is required.
    result = runner.invoke(app, [])
    assert result.exit_code != 0
    # Use result.output to capture both stdout and stderr
    assert "Missing argument" in result.output or "Error" in result.output or "Usage" in result.output

def test_cli_pass(tmp_path: Path) -> None:
    d = tmp_path / "valid.md"
    d.write_text("# Valid\n\n![Alt](img.png)")
    result = runner.invoke(app, [str(d)])
    assert result.exit_code == 0
    assert "No errors found" in result.output

def test_cli_fail(tmp_path: Path) -> None:
    d = tmp_path / "invalid.md"
    d.write_text("# H1\n### H3")
    result = runner.invoke(app, [str(d)])
    assert result.exit_code == 1
    assert "Linting Errors" in result.output
    assert "heading-hierarchy" in result.output

def test_cli_config(tmp_path: Path) -> None:
    config = tmp_path / "config.yaml"
    config.write_text("ignore: ['heading-hierarchy']")
    d = tmp_path / "invalid.md"
    d.write_text("# H1\n### H3")
    result = runner.invoke(app, [str(d), "--config", str(config)])
    assert result.exit_code == 0
    assert "No errors found" in result.output
