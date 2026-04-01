import shutil
import sys
import tempfile
from pathlib import Path
from typing import Any, Generator
from unittest.mock import MagicMock

import numpy as np
import pytest

# Add src to pythonpath so imports work as if installed
sys.path.append(str(Path(__file__).parent.parent / "src"))


@pytest.fixture
def temp_dir() -> Generator[Path, None, None]:
    """Create a temporary directory for file operations."""
    temp_dir = tempfile.mkdtemp()
    yield Path(temp_dir)
    shutil.rmtree(temp_dir)


@pytest.fixture
def temp_db_path(temp_dir: Path) -> str:
    """Create a temporary path for ChromaDB."""
    db_path = temp_dir / "chroma_db_test"
    return str(db_path)


@pytest.fixture
def mock_sentence_transformer() -> Any:
    """Mock the SentenceTransformer model."""
    mock_model = MagicMock()
    # Return numpy array so .tolist() works
    mock_model.encode.return_value = np.array([[0.1, 0.2, 0.3]])
    return mock_model
