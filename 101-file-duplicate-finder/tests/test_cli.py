from pathlib import Path

import pytest
from click.testing import CliRunner

from src.cli import cli


@pytest.fixture
def runner() -> CliRunner:
    return CliRunner()


def test_cli_scan_basic(runner: CliRunner, tmp_path: Path) -> None:
    (tmp_path / "f1.txt").write_text("hello")
    (tmp_path / "f2.txt").write_text("hello")
    (tmp_path / "unique.txt").write_text("world")

    result = runner.invoke(cli, [str(tmp_path)])

    assert result.exit_code == 0
    assert "Found 1 groups with 1 duplicates" in result.output
    assert "f1.txt" in result.output
    assert "f2.txt" in result.output


def test_cli_delete_dry_run(runner: CliRunner, tmp_path: Path) -> None:
    (tmp_path / "f1.txt").write_text("dup")
    (tmp_path / "f2.txt").write_text("dup")

    result = runner.invoke(cli, [str(tmp_path), "--delete", "--dry-run"])

    assert result.exit_code == 0
    assert "[Dry Run] Would delete" in result.output
    assert (tmp_path / "f1.txt").exists()
    assert (tmp_path / "f2.txt").exists()


def test_cli_interactive(runner: CliRunner, tmp_path: Path) -> None:
    (tmp_path / "f1.txt").write_text("dup")
    (tmp_path / "f2.txt").write_text("dup")

    # Simulate user input: Select 1 (f1.txt), confirm delete (y)
    result = runner.invoke(cli, [str(tmp_path), "--interactive"], input="1\ny\n")

    assert result.exit_code == 0
    assert "Select file to KEEP" in result.output
    assert "Action complete" in result.output

    # One file should remain, one deleted
    assert len(list(tmp_path.glob("*.txt"))) == 1


def test_cli_hardlink(runner: CliRunner, tmp_path: Path) -> None:
    (tmp_path / "f1.txt").write_text("dup")
    (tmp_path / "f2.txt").write_text("dup")

    result = runner.invoke(cli, [str(tmp_path), "--hardlink"])

    assert result.exit_code == 0

    # Check inodes
    s1 = (tmp_path / "f1.txt").stat()
    s2 = (tmp_path / "f2.txt").stat()
    assert s1.st_ino == s2.st_ino
