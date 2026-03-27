from __future__ import annotations

from collections import Counter
from dataclasses import dataclass, field, asdict
from datetime import datetime
from typing import Dict, Iterator, Optional, Any

from git import Commit

@dataclass
class AuthorStats:
    name: str
    email: str
    commits: int = 0
    additions: int = 0
    deletions: int = 0
    first_commit: datetime = field(default_factory=datetime.now)
    last_commit: datetime = field(default_factory=lambda: datetime.min)

@dataclass
class RepoStats:
    authors: Dict[str, AuthorStats] = field(default_factory=dict)
    files: Counter[str] = field(default_factory=Counter)
    commits_per_day: Counter[str] = field(default_factory=Counter)
    commits_per_hour: Counter[int] = field(default_factory=Counter)
    total_commits: int = 0

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary, handling Counter objects correctly."""
        return {
            "authors": {k: asdict(v) for k, v in self.authors.items()},
            "files": dict(self.files),
            "commits_per_day": dict(self.commits_per_day),
            "commits_per_hour": dict(self.commits_per_hour),
            "total_commits": self.total_commits
        }

class Analyzer:
    """Analyzes git commit history."""

    def analyze(self, commits: Iterator[Commit]) -> RepoStats:
        """
        Analyze the given commits and return statistics.

        Args:
            commits: An iterator of git.Commit objects.

        Returns:
            RepoStats object containing the analysis results.
        """
        stats = RepoStats()

        # We use a local map for authors to easily update existing entries
        author_map: Dict[str, AuthorStats] = {}

        for commit in commits:
            stats.total_commits += 1

            # Author stats
            author_email = str(commit.author.email) if commit.author.email else "unknown@example.com"
            author_name = str(commit.author.name) if commit.author.name else "Unknown"
            commit_dt = commit.committed_datetime

            if author_email not in author_map:
                author_map[author_email] = AuthorStats(
                    name=author_name,
                    email=author_email,
                    commits=0,
                    additions=0,
                    deletions=0,
                    first_commit=commit_dt,
                    last_commit=commit_dt
                )

            a_stats = author_map[author_email]
            a_stats.commits += 1

            # Update dates
            if commit_dt < a_stats.first_commit:
                a_stats.first_commit = commit_dt
            if commit_dt > a_stats.last_commit:
                a_stats.last_commit = commit_dt

            # Stats (additions/deletions/files)
            try:
                # commit.stats is expensive
                c_stats = commit.stats

                # Total additions/deletions for this commit
                a_stats.additions += c_stats.total.get('insertions', 0)
                a_stats.deletions += c_stats.total.get('deletions', 0)

                # File churn
                for file_path in c_stats.files.keys():
                    stats.files[file_path] += 1

            except Exception:
                # Fallback if stats cannot be retrieved
                pass

            # Time stats
            day_str = commit_dt.strftime("%Y-%m-%d")
            stats.commits_per_day[day_str] += 1
            stats.commits_per_hour[commit_dt.hour] += 1

        stats.authors = author_map
        return stats
