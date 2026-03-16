import os
from click.testing import CliRunner
from src.cli import init, add, commit, log, branch, checkout, run


def test_cli_init() -> None:
    runner = CliRunner()
    with runner.isolated_filesystem():
        result = runner.invoke(init)
        assert result.exit_code == 0
        assert "Initialized" in result.output
        assert os.path.exists(".pvc")


def test_cli_commit_flow() -> None:
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(init)

        with open("prompt.txt", "w") as f:
            f.write("content")

        result = runner.invoke(add, ["prompt.txt"])
        assert result.exit_code == 0
        assert "Added" in result.output

        result = runner.invoke(commit, ["-m", "init"])
        assert result.exit_code == 0
        assert "Committed" in result.output

        result = runner.invoke(log)
        assert result.exit_code == 0
        assert "init" in result.output


def test_cli_branch_checkout() -> None:
    runner = CliRunner()
    with runner.isolated_filesystem():
        runner.invoke(init)
        with open("p1.txt", "w") as f:
            f.write("v1")
        runner.invoke(add, ["p1.txt"])
        runner.invoke(commit, ["-m", "c1"])

        runner.invoke(branch, ["b1"])
        runner.invoke(checkout, ["b1"])

        with open("p1.txt", "w") as f:
            f.write("v2")
        runner.invoke(add, ["p1.txt"])
        runner.invoke(commit, ["-m", "c2"])

        runner.invoke(checkout, ["main"])
        with open("p1.txt", "r") as f:
            assert f.read() == "v1"


def test_cli_run_error(mocker: object) -> None:
    # Mock executor to raise error
    # type ignore for mocker
    mocker.patch("src.executor.execute_prompt", side_effect=Exception("API Error"))  # type: ignore
    runner = CliRunner()
    with runner.isolated_filesystem():
        with open("prompt.txt", "w") as f:
            f.write("hello")
        result = runner.invoke(run, ["prompt.txt", "--model", "gpt-3.5-turbo"])
        assert result.exit_code == 1
        assert "Error: API Error" in result.output
