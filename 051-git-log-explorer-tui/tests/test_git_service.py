import pytest
from unittest.mock import MagicMock
from datetime import datetime
from src.git_service import CommitData

class TestGitService:
    def test_get_commits_success(self, git_service, mock_repo):
        # Mock iter_commits
        commit1 = MagicMock()
        commit1.hexsha = "abcdef1234567890"
        commit1.author.name = "Test Author"
        commit1.committed_date = 1678886400  # 2023-03-15 13:20:00 UTC
        commit1.message = "Initial commit"
        commit1.summary = "Initial commit"

        mock_repo.iter_commits.return_value = [commit1]
        # mock_repo.head.commit access should not raise
        mock_repo.head.commit = commit1

        result = git_service.get_commits()

        assert result.success is True
        assert len(result.data) == 1
        assert result.data[0].hexsha == "abcdef1234567890"
        assert result.data[0].author == "Test Author"
        assert result.data[0].date == "2023-03-15 13:20:00"

    def test_get_commits_empty(self, git_service, mock_repo):
        # Mock empty repo (raises ValueError on head.commit access usually)

        # Create a mock for head that raises ValueError on commit access
        class BadHead:
            @property
            def commit(self):
                raise ValueError("Bad head")

        mock_repo.head = BadHead()

        result = git_service.get_commits()
        assert result.success is True
        assert result.data == []

    def test_get_commit_details_success(self, git_service, mock_repo):
        mock_commit = MagicMock()
        mock_commit.hexsha = "abcdef"
        mock_commit.author.name = "Author"
        mock_commit.author.email = "author@example.com"
        mock_commit.committed_date = 1678886400
        mock_commit.message = "Message"

        # Mock diff
        mock_diff = MagicMock()
        mock_diff.a_path = "file.txt"
        mock_diff.b_path = "file.txt"
        mock_diff.diff = b"diff content"

        mock_commit.parents = [MagicMock()]
        mock_commit.parents[0].diff.return_value = [mock_diff]

        mock_repo.commit.return_value = mock_commit

        result = git_service.get_commit_details("abcdef")

        assert result.success is True
        assert "Commit: abcdef" in result.data
        assert "diff content" in result.data

    def test_checkout_branch_success(self, git_service, mock_repo):
        result = git_service.checkout_branch("main")

        assert result.success is True
        mock_repo.git.checkout.assert_called_with("main")

    def test_cherry_pick_success(self, git_service, mock_repo):
        result = git_service.cherry_pick("abcdef")

        assert result.success is True
        mock_repo.git.cherry_pick.assert_called_with("abcdef")
