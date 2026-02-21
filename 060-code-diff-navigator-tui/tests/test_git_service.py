import pytest
from unittest.mock import MagicMock, patch
import os
import git
from src.core.git_service import GitService


@pytest.fixture
def mock_repo():
    with patch("git.Repo") as MockRepo:
        repo_instance = MagicMock()
        repo_instance.working_dir = "/mock/repo"
        repo_instance.git.ls_files.return_value = "file1.txt\nfile2.py"
        MockRepo.return_value = repo_instance
        yield MockRepo


def test_git_service_init_valid(mock_repo):
    service = GitService("/mock/repo")
    assert service.is_git_repo()
    assert service.repo_path == "/mock/repo"


def test_git_service_init_invalid():
    with patch("git.Repo", side_effect=git.exc.InvalidGitRepositoryError):
        service = GitService("/invalid/repo")
        assert not service.is_git_repo()
        # Fallback to abspath of input
        assert service.repo_path == os.path.abspath("/invalid/repo")


def test_get_all_files_git(mock_repo):
    service = GitService("/mock/repo")

    # Mock ls_files behavior
    service.repo.git.ls_files.return_value = "file1.txt\nfile2.py"

    files = service.get_all_files()
    assert "file1.txt" in files
    assert "file2.py" in files
    assert len(files) == 2


def test_get_file_content_git(mock_repo):
    service = GitService("/mock/repo")
    service.repo.git.show.return_value = "content"

    content = service.get_file_content("file1.txt", "HEAD")
    assert content == "content"
    service.repo.git.show.assert_called_with("HEAD:file1.txt")


def test_get_file_content_disk(mock_repo):
    service = GitService("/mock/repo")

    # Mock open and exists
    with patch("builtins.open", new_callable=MagicMock) as mock_open:
        mock_file = mock_open.return_value.__enter__.return_value
        mock_file.read.return_value = "disk content"

        with patch("os.path.exists", return_value=True):
            content = service.get_file_content("file1.txt", None)
            assert content == "disk content"


def test_walk_directory_fallback():
    # Test directory walking when not a git repo
    with patch("git.Repo", side_effect=git.exc.InvalidGitRepositoryError):
        with patch("os.walk") as mock_walk:
            # os.walk yields (root, dirs, files)
            mock_walk.return_value = [
                ("/root", [], ["file1.txt"]),
                ("/root/subdir", [], ["file2.py"]),
            ]

            # We need to mock os.path.relpath because we are using fake paths
            # But os.path.relpath is pure logic usually, doesn't hit disk.
            # However, on Windows vs Linux paths differ.
            # Let's assume linux paths in test or use os.path.join

            service = GitService("/root")

            with patch("os.path.relpath") as mock_relpath:

                def side_effect(path, start):
                    # path: /root/file1.txt, start: /root -> file1.txt
                    if path == "/root/file1.txt":
                        return "file1.txt"
                    if path == "/root/subdir/file2.py":
                        return "subdir/file2.py"
                    return path

                mock_relpath.side_effect = side_effect

                files = service.get_all_files()
                assert "file1.txt" in files
                assert "subdir/file2.py" in files
