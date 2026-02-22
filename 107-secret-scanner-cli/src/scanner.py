"""
Core scanning logic for detecting secrets in files.
"""

import os
from collections.abc import Iterator
from pathlib import Path

import git
from git.exc import InvalidGitRepositoryError

from .entropy import calculate_shannon_entropy
from .patterns import compile_patterns

SNIPPET_LENGTH = 50


class Finding:
    """Represents a discovered secret."""

    def __init__(
        self,
        file_path: str,
        line_number: int,
        secret_type: str,
        snippet: str,
        entropy: float,
    ):
        self.file_path = file_path
        self.line_number = line_number
        self.secret_type = secret_type
        self.snippet = snippet
        self.entropy = entropy


class SecretScanner:
    """Scanner for detecting secrets in files."""

    def __init__(self, entropy_threshold: float = 3.8):
        """
        Initialize the scanner.

        Args:
            entropy_threshold: Minimum Shannon entropy to consider a
                generic secret suspicious.
        """
        self.entropy_threshold = entropy_threshold
        self.compiled_patterns = compile_patterns()

    def scan_path(self, path: Path, recursive: bool = True) -> Iterator[Finding]:
        """
        Scan a file or directory for secrets.

        Args:
            path: Path to scan.
            recursive: Whether to scan directories recursively.

        Yields:
            Finding objects for each detected secret.
        """
        path = Path(path).resolve()

        if path.is_file():
            yield from self._scan_file(path)
            return

        # Try to use git to respect .gitignore
        try:
            yield from self._scan_git_repo(path, recursive)
        except (InvalidGitRepositoryError, ValueError):
            # Fallback to standard os.walk or iterdir
            yield from self._scan_directory_fallback(path, recursive)

    def _scan_git_repo(self, path: Path, recursive: bool) -> Iterator[Finding]:
        """Scan using git to respect ignore rules."""
        repo = git.Repo(path, search_parent_directories=True)
        repo_root = Path(repo.working_dir)

        # Getting relative path for ls-files argument
        rel_path = path.relative_to(repo_root)
        if str(rel_path) == ".":
            files = repo.git.ls_files().splitlines()
        else:
            files = repo.git.ls_files(str(rel_path)).splitlines()

        for file_rel in files:
            file_abs = repo_root / file_rel
            if file_abs.exists() and file_abs.is_file():
                # If not recursive, ensure it's a direct child of path
                if not recursive and file_abs.parent != path:
                    continue
                yield from self._scan_file(file_abs)

    def _scan_directory_fallback(
        self, path: Path, recursive: bool
    ) -> Iterator[Finding]:
        """Fallback scan using os.walk or iterdir."""
        if recursive:
            for root, _, files in os.walk(path):
                for file_name in files:
                    file_path = Path(root) / file_name
                    yield from self._scan_file(file_path)
        else:
            for file_path in path.iterdir():
                if file_path.is_file():
                    yield from self._scan_file(file_path)

    def _scan_file(self, file_path: Path) -> Iterator[Finding]:
        """Scan a single file."""
        try:
            # Skip binary files by attempting to read as text
            with open(file_path, encoding="utf-8") as f:
                for line_num, line in enumerate(f, 1):
                    yield from self._scan_line(file_path, line_num, line)
        except UnicodeDecodeError:
            # Likely binary file
            pass
        except Exception:
            # Permission errors or other IO issues
            pass

    def _scan_line(
        self, file_path: Path, line_num: int, line: str
    ) -> Iterator[Finding]:
        """Scan a single line for patterns."""
        for name, pattern in self.compiled_patterns:
            for match in pattern.finditer(line):
                # If the pattern has groups, prefer the last group as the secret
                # (usually the value part of key=value)
                if match.lastindex is not None:
                    secret = match.group(match.lastindex)
                else:
                    secret = match.group(0)

                entropy = calculate_shannon_entropy(secret)

                # For "Generic API Key", enforce entropy threshold
                if name == "Generic API Key" and entropy < self.entropy_threshold:
                    continue

                if len(secret) > SNIPPET_LENGTH:
                    snippet = secret[:SNIPPET_LENGTH] + "..."
                else:
                    snippet = secret

                yield Finding(
                    file_path=str(file_path),
                    line_number=line_num,
                    secret_type=name,
                    snippet=snippet,
                    entropy=entropy,
                )
