import pytest
from git import Repo, Actor
import os
import shutil
import tempfile
from datetime import datetime

@pytest.fixture
def temp_git_repo():
    """Creates a temporary git repository with some history."""
    temp_dir = tempfile.mkdtemp()
    repo = Repo.init(temp_dir)

    author1 = Actor("Author One", "author1@example.com")
    author2 = Actor("Author Two", "author2@example.com")

    # Commit 1: Author 1 adds file1
    file1 = os.path.join(temp_dir, "file1.txt")
    with open(file1, "w") as f:
        f.write("Initial content\n")
    repo.index.add([file1])
    # Note: commit_date must be timestamp or string?
    # GitPython expects strings for date usually or environment vars?
    # commit argument author_date and commit_date accept strings in specific format or timestamps?
    # Actually, passing author/committer objects with env vars might be needed for precise control,
    # but let's try just setting them via environment or relying on system time if tricky.
    # To be deterministic, we can use environment variables for dates.

    # For simplicity, we just commit. The exact date might not matter for general tests,
    # but for date filtering tests it does.
    # We can mock time or use specific dates.

    # GitPython commit allows `author_date` string.
    repo.index.commit(
        "Initial commit",
        author=author1,
        committer=author1,
        author_date="2023-01-01 10:00:00",
        commit_date="2023-01-01 10:00:00"
    )

    # Commit 2: Author 2 modifies file1
    with open(file1, "a") as f:
        f.write("Update content\n")
    repo.index.add([file1])
    repo.index.commit(
        "Update file1",
        author=author2,
        committer=author2,
        author_date="2023-01-02 11:00:00",
        commit_date="2023-01-02 11:00:00"
    )

    # Commit 3: Author 1 adds file2
    file2 = os.path.join(temp_dir, "file2.txt")
    with open(file2, "w") as f:
        f.write("New file content\n")
    repo.index.add([file2])
    repo.index.commit(
        "Add file2",
        author=author1,
        committer=author1,
        author_date="2023-01-03 12:00:00",
        commit_date="2023-01-03 12:00:00"
    )

    yield temp_dir

    # Cleanup
    shutil.rmtree(temp_dir)
