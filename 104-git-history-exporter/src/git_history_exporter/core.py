import os
from datetime import datetime
from typing import Iterator, Optional

from git import Repo, Commit
from git.exc import InvalidGitRepositoryError

class GitLoader:
    """Handles loading and traversing a git repository."""

    def __init__(self, repo_path: str) -> None:
        """
        Initialize the GitLoader.

        Args:
            repo_path: Path to the git repository.

        Raises:
            ValueError: If the path does not exist or is not a valid git repository.
        """
        if not os.path.exists(repo_path):
            raise ValueError(f"Repository path does not exist: {repo_path}")

        try:
            self.repo = Repo(repo_path)
            # Ensure it's a valid repo by checking for working tree or bare repo
            if self.repo.bare:
                pass # Bare repos are fine too
        except InvalidGitRepositoryError:
            raise ValueError(f"Invalid git repository at {repo_path}")
        except Exception as e:
            raise ValueError(f"Error loading repository at {repo_path}: {e}")

    def get_commits(
        self,
        rev: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        author: Optional[str] = None,
    ) -> Iterator[Commit]:
        """
        Yields commits matching the criteria.

        Args:
            rev: Revision to start from (e.g., "HEAD", "master", "v1.0"). Defaults to HEAD.
            start_date: Filter commits after this date.
            end_date: Filter commits before this date.
            author: Filter commits by this author name (substring match, case-insensitive).

        Yields:
            git.Commit objects.
        """
        revision = rev or "HEAD"

        try:
            commits = self.repo.iter_commits(rev=revision)
        except Exception:
            # If revision doesn't exist or repo is empty
            return

        for commit in commits:
            commit_ts = commit.committed_date

            # Check start_date (filter out commits older than start_date)
            if start_date:
                # committed_date is timestamp (float/int)
                if commit_ts < start_date.timestamp():
                    continue

            # Check end_date (filter out commits newer than end_date)
            if end_date:
                if commit_ts > end_date.timestamp():
                    continue

            # Check author
            if author:
                commit_author = commit.author.name or ""
                if author.lower() not in commit_author.lower():
                    continue

            yield commit

    def get_repo_name(self) -> str:
        """Returns the name of the repository directory."""
        if self.repo.working_dir:
            return os.path.basename(os.path.abspath(str(self.repo.working_dir)))
        return "unknown_repo"
