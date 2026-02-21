import git
from typing import List, Optional
import os


class GitService:
    def __init__(self, repo_path: str = ".") -> None:
        self.repo_path = os.path.abspath(repo_path)
        self.repo: Optional[git.Repo] = None
        try:
            self.repo = git.Repo(self.repo_path, search_parent_directories=True)
            # Update repo_path to the actual root of the repo
            if self.repo.working_dir:
                self.repo_path = str(self.repo.working_dir)
        except (git.exc.InvalidGitRepositoryError, git.exc.NoSuchPathError):
            self.repo = None

    def is_git_repo(self) -> bool:
        return self.repo is not None

    def get_all_files(self) -> List[str]:
        """Returns a list of all files in the repo or directory."""
        if self.is_git_repo() and self.repo:
            # Use git ls-files for tracked files
            try:
                tracked = self.repo.git.ls_files().splitlines()
                # untracked = self.repo.git.ls_files("--others", "--exclude-standard").splitlines()
                # For simplicity, stick to tracked files for git mode, or combine?
                # User might want to diff untracked files too.
                untracked = self.repo.git.ls_files(
                    "--others", "--exclude-standard"
                ).splitlines()
                files = list(set(tracked + untracked))
                return sorted(files)
            except Exception:
                return self._walk_directory()
        else:
            return self._walk_directory()

    def _walk_directory(self) -> List[str]:
        file_list = []
        for root, dirs, files in os.walk(self.repo_path):
            # Skip hidden dirs like .git, .venv, etc.
            dirs[:] = [d for d in dirs if not d.startswith(".")]

            for file in files:
                rel_path = os.path.relpath(os.path.join(root, file), self.repo_path)
                file_list.append(rel_path)
        return sorted(file_list)

    def get_file_content(self, file_path: str, revision: Optional[str] = None) -> str:
        """
        Get content of a file.
        If revision is None, read from disk (working directory).
        If revision is a commit hash or "HEAD", read from git history.
        """
        if revision is None:
            # Read from disk
            full_path = os.path.join(self.repo_path, file_path)
            if not os.path.exists(full_path):
                return ""
            try:
                with open(full_path, "r", encoding="utf-8", errors="replace") as f:
                    return f.read()
            except Exception as e:
                return f"Error reading file: {e}"

        if self.is_git_repo() and self.repo:
            try:
                # show revision:path
                # Note: file_path must be relative to repo root
                return self.repo.git.show(f"{revision}:{file_path}")
            except git.exc.GitCommandError as e:
                return f"Error reading git object: {e}"

        return "Not a git repository."
