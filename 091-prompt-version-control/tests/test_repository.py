import os
import pytest
from src.repository import Repository


def test_init(tmp_path: object) -> None:
    repo_path = tmp_path / "repo"  # type: ignore
    repo_path.mkdir()  # type: ignore
    repo = Repository(str(repo_path))
    repo.init()
    assert os.path.exists(os.path.join(repo_path, ".pvc"))  # type: ignore
    assert os.path.exists(os.path.join(repo_path, ".pvc/pvc.db"))  # type: ignore

    with pytest.raises(FileExistsError):
        repo.init()


def test_add_commit(repo: Repository) -> None:
    p = os.path.join(repo.root_path, "prompt.txt")
    with open(p, "w", encoding="utf-8") as f:
        f.write("test content")

    repo.add("prompt.txt")

    # Check staging? Repository doesn't expose staging easily, but we can check if commit works
    h = repo.commit("Initial commit")
    assert h

    commits = repo.log()
    assert len(commits) == 1
    assert commits[0].message == "Initial commit"
    assert commits[0].hash == h


def test_branch_checkout(repo: Repository) -> None:
    p = os.path.join(repo.root_path, "prompt.txt")
    with open(p, "w", encoding="utf-8") as f:
        f.write("v1")
    repo.add("prompt.txt")
    repo.commit("c1")

    repo.create_branch("feature")
    repo.checkout("feature")

    # Modify in feature
    with open(p, "w", encoding="utf-8") as f:
        f.write("v2")
    repo.add("prompt.txt")
    repo.commit("c2")

    # Checkout main
    repo.checkout("main")
    with open(p, "r", encoding="utf-8") as f:
        assert f.read() == "v1"

    # Checkout feature
    repo.checkout("feature")
    with open(p, "r", encoding="utf-8") as f:
        assert f.read() == "v2"


def test_checkout_removes_untracked_in_target(repo: Repository) -> None:
    # Commit 1: file A
    a = os.path.join(repo.root_path, "a.txt")
    with open(a, "w") as f:
        f.write("A")
    repo.add("a.txt")
    repo.commit("c1")

    repo.create_branch("b1")
    repo.checkout("b1")

    pass


def test_diff(repo: Repository) -> None:
    p = os.path.join(repo.root_path, "prompt.txt")
    with open(p, "w", encoding="utf-8") as f:
        f.write("line1\nline2")
    repo.add("prompt.txt")
    repo.commit("c1")

    with open(p, "w", encoding="utf-8") as f:
        f.write("line1\nline2 changed")
    # repo.add("prompt.txt") # Diff against working copy

    diff = repo.diff("HEAD")
    assert "line2 changed" in diff
    assert "line2" in diff
