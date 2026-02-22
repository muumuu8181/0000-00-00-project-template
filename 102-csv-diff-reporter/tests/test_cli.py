from pathlib import Path
from typing import Tuple

import pandas as pd
import pytest
from typer.testing import CliRunner

from csv_diff_reporter.cli import app

runner = CliRunner()

@pytest.fixture
def sample_csvs(tmp_path: Path) -> Tuple[Path, Path]:
    f1 = tmp_path / "file1.csv"
    f2 = tmp_path / "file2.csv"

    df1 = pd.DataFrame({"id": [1, 2], "val": ["A", "B"]})
    df2 = pd.DataFrame({"id": [1, 3], "val": ["A", "C"]})

    df1.to_csv(f1, index=False)
    df2.to_csv(f2, index=False)

    return f1, f2

def test_cli_basic_diff(sample_csvs: Tuple[Path, Path]) -> None:
    f1, f2 = sample_csvs
    result = runner.invoke(app, [str(f1), str(f2), "--key", "id"])
    assert result.exit_code == 0
    assert "Added Rows" in result.stdout
    assert "Removed Rows" in result.stdout
    # Check specific values
    assert "3" in result.stdout # Added id 3
    assert "2" in result.stdout # Removed id 2

def test_cli_json_output(sample_csvs: Tuple[Path, Path]) -> None:
    f1, f2 = sample_csvs
    result = runner.invoke(app, [str(f1), str(f2), "--key", "id", "--format", "json"])
    assert result.exit_code == 0
    import json
    data = json.loads(result.stdout)
    assert data["stats"]["added"] == 1
    assert data["stats"]["removed"] == 1

def test_cli_output_file(sample_csvs: Tuple[Path, Path], tmp_path: Path) -> None:
    f1, f2 = sample_csvs
    outfile = tmp_path / "report.md"
    result = runner.invoke(app, [
        str(f1),
        str(f2),
        "--key", "id",
        "--format", "markdown",
        "--output", str(outfile)
    ])
    assert result.exit_code == 0
    assert outfile.exists()
    content = outfile.read_text()
    assert "# CSV Diff Report" in content

def test_cli_missing_key(sample_csvs: Tuple[Path, Path]) -> None:
    f1, f2 = sample_csvs
    # Key is required
    result = runner.invoke(app, [str(f1), str(f2)])
    assert result.exit_code != 0
    # Typer/Click prints errors to stderr usually, but output captures it
    # depending on runner config. By default invoke() captures both but separates them?
    # Let's check both or just use result.output.
    output = result.stdout + (result.stderr if result.stderr else "")
    assert "Missing option '--key'" in output or "Error" in output

def test_cli_invalid_file() -> None:
    result = runner.invoke(app, ["nonexistent1.csv", "nonexistent2.csv", "--key", "id"])
    assert result.exit_code != 0
    output = result.stdout + (result.stderr if result.stderr else "")
    assert "does not exist" in output or "Error" in output
