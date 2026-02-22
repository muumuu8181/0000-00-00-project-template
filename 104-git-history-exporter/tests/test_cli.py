from click.testing import CliRunner
from git_history_exporter.cli import main
import os

def test_cli_help():
    runner = CliRunner()
    result = runner.invoke(main, ['--help'])
    assert result.exit_code == 0
    assert "Analyze git history" in result.output

def test_cli_analysis(temp_git_repo, tmp_path):
    runner = CliRunner()
    out_file = tmp_path / "report.json"
    result = runner.invoke(main, [
        '--repo', temp_git_repo,
        '--output', str(out_file)
    ])

    if result.exit_code != 0:
        print(result.output)
        print(result.exception)

    assert result.exit_code == 0
    assert out_file.exists()

def test_cli_invalid_date(temp_git_repo, tmp_path):
    runner = CliRunner()
    out_file = tmp_path / "report.json"
    result = runner.invoke(main, [
        '--repo', temp_git_repo,
        '--output', str(out_file),
        '--since', 'invalid-date'
    ])
    assert result.exit_code != 0
    assert "Invalid start date format" in result.output
