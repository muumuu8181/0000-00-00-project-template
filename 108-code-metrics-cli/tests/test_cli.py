from click.testing import CliRunner
from src.cli import main
from pathlib import Path
import pytest
import os

@pytest.fixture
def runner():
    return CliRunner()

def test_cli_help(runner):
    result = runner.invoke(main, ['--help'])
    assert result.exit_code == 0
    assert "Calculate code metrics" in result.output

def test_cli_analyze_file(runner):
    with runner.isolated_filesystem():
        Path("hello.py").write_text("print('Hello')", encoding="utf-8")

        result = runner.invoke(main, ["hello.py"], env={"COLUMNS": "120"})
        assert result.exit_code == 0
        assert "hello.py" in result.output
        assert "Python" in result.output

def test_cli_analyze_directory(runner):
    with runner.isolated_filesystem():
        Path("src").mkdir()
        (Path("src") / "a.py").write_text("print('A')", encoding="utf-8")
        (Path("src") / "b.js").write_text("console.log('B')", encoding="utf-8")

        result = runner.invoke(main, ["src"], env={"COLUMNS": "120"})
        assert result.exit_code == 0
        assert "a.py" in result.output
        assert "b.js" in result.output

def test_cli_exclude(runner):
    with runner.isolated_filesystem():
        Path("ignore_me").mkdir()
        (Path("ignore_me") / "bad.py").write_text("print('Bad')", encoding="utf-8")
        Path("good.py").write_text("print('Good')", encoding="utf-8")

        result = runner.invoke(main, [".", '--exclude', 'ignore_me'], env={"COLUMNS": "120"})
        assert result.exit_code == 0
        assert "good.py" in result.output
        assert "bad.py" not in result.output

def test_cli_exclude_glob(runner):
    with runner.isolated_filesystem():
        Path("test_foo.py").write_text("print('test')", encoding="utf-8")
        Path("main.py").write_text("print('main')", encoding="utf-8")

        # Exclude test_*.py
        result = runner.invoke(main, [".", '--exclude', 'test_*.py'], env={"COLUMNS": "120"})
        assert result.exit_code == 0
        assert "main.py" in result.output
        assert "test_foo.py" not in result.output

def test_cli_no_files(runner):
    with runner.isolated_filesystem():
        result = runner.invoke(main, ["."], env={"COLUMNS": "120"})
        assert "No supported files found" in result.output
