import pytest
from unittest.mock import MagicMock
import sys
import os

# Add project root to python path for testing
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.git_service import GitService


@pytest.fixture
def mock_repo():
    repo = MagicMock()
    return repo


@pytest.fixture
def git_service(mock_repo):
    service = GitService(repo_path=".")
    service.repo = mock_repo
    return service
