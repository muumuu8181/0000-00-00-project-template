from git_history_exporter.core import GitLoader
from git_history_exporter.analyzer import Analyzer
import os

def test_analyze_repo(temp_git_repo):
    loader = GitLoader(temp_git_repo)
    analyzer = Analyzer()

    commits = loader.get_commits()
    stats = analyzer.analyze(commits)

    assert stats.total_commits == 3
    assert len(stats.authors) == 2

    a1 = stats.authors["author1@example.com"]
    assert a1.commits == 2
    assert a1.name == "Author One"

    a2 = stats.authors["author2@example.com"]
    assert a2.commits == 1
    assert a2.name == "Author Two"

    # File churn: check if files are tracked
    # Note: GitPython paths might be relative to repo root
    assert stats.files["file1.txt"] == 2
    assert stats.files["file2.txt"] == 1

def test_analyze_with_date_filter(temp_git_repo):
    loader = GitLoader(temp_git_repo)
    analyzer = Analyzer()

    from datetime import datetime

    # Filter only first commit
    commits = loader.get_commits(end_date=datetime(2023, 1, 1, 23, 59, 59))
    stats = analyzer.analyze(commits)

    assert stats.total_commits == 1
    assert "author1@example.com" in stats.authors
    assert "author2@example.com" not in stats.authors

def test_analyze_with_author_filter(temp_git_repo):
    loader = GitLoader(temp_git_repo)
    analyzer = Analyzer()

    commits = loader.get_commits(author="Author Two")
    stats = analyzer.analyze(commits)

    assert stats.total_commits == 1
    assert "author2@example.com" in stats.authors
    assert "author1@example.com" not in stats.authors
