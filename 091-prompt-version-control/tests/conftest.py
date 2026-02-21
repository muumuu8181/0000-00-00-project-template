import os
import pytest
import sys
from typing import Generator

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.repository import Repository


@pytest.fixture
def repo_dir(tmp_path: object) -> Generator[object, None, None]:
    # tmp_path is pathlib.Path
    d = tmp_path / "repo"  # type: ignore
    d.mkdir()  # type: ignore
    # We must ensure we change back
    cwd = os.getcwd()
    os.chdir(d)  # type: ignore
    yield d  # type: ignore
    os.chdir(cwd)


@pytest.fixture
def repo(repo_dir: object) -> Repository:
    r = Repository(str(repo_dir))
    r.init()
    return r
