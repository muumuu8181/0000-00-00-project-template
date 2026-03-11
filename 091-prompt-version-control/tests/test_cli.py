import os

from click.testing import CliRunner

from src.cli import cli


def test_cli_init():
    runner = CliRunner()
    with runner.isolated_filesystem():
        result = runner.invoke(cli, ["init"])
        assert result.exit_code == 0
        assert "Initialized empty PVC repository" in result.output
        assert os.path.exists("prompt_version_control.db")


def test_cli_commit():
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(cli, ["init"])
        result = runner.invoke(cli, ["commit", "-m", "First", "Hello"])
        assert result.exit_code == 0
        assert "Committed" in result.output


def test_cli_log():
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(cli, ["init"])
        runner.invoke(cli, ["commit", "-m", "First", "Hello"])
        result = runner.invoke(cli, ["log"])
        assert result.exit_code == 0
        assert "First" in result.output
        # Log shows message, not prompt text in table
        assert "Hello" not in result.output
        assert "user" in result.output


def test_cli_diff():
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(cli, ["init"])
        runner.invoke(cli, ["commit", "-m", "First", "Hello"])
        runner.invoke(cli, ["branch", "feature"])
        runner.invoke(cli, ["checkout", "feature"])
        runner.invoke(cli, ["commit", "-m", "Second", "Hello World"])

        result = runner.invoke(cli, ["diff", "main", "feature"])
        assert result.exit_code == 0
        assert "Hello" in result.output
        assert "Hello World" in result.output


def test_cli_branch_checkout():
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(cli, ["init"])
        runner.invoke(cli, ["commit", "-m", "First", "Hello"])

        result = runner.invoke(cli, ["branch", "feature"])
        assert result.exit_code == 0
        assert "Created branch 'feature'" in result.output

        result = runner.invoke(cli, ["checkout", "feature"])
        assert result.exit_code == 0
        assert "Switched to 'feature'" in result.output


def test_cli_tag():
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(cli, ["init"])
        runner.invoke(cli, ["commit", "-m", "First", "Hello"])

        result = runner.invoke(cli, ["tag", "v1.0"])
        assert result.exit_code == 0
        assert "Created tag 'v1.0'" in result.output

        runner.invoke(cli, ["commit", "-m", "Second", "Hello 2"])

        result = runner.invoke(cli, ["checkout", "v1.0"])
        assert result.exit_code == 0

        # Log should only show the first commit
        result = runner.invoke(cli, ["log"])
        assert "First" in result.output
        assert "Second" not in result.output


def test_cli_run_no_key():
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(cli, ["init"])
        runner.invoke(cli, ["commit", "-m", "First", "Hello"])

        # We expect it to fail because API key is missing in the isolated env

        # Let's mock the keys to be empty
        env = os.environ.copy()
        if "OPENAI_API_KEY" in env:
            del env["OPENAI_API_KEY"]

        result = runner.invoke(cli, ["run", "--model", "gpt-4o"], env=env)

        assert "OPENAI_API_KEY not found" in result.output
