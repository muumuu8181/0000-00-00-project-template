import os

# Ensure we're importable
import sys
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.db import EvaluationDB
from src.main import app


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def mock_anthropic(mocker):
    # Mock the Anthropic client within the evaluator module
    mock_client = MagicMock()
    mocker.patch("src.evaluator.Anthropic", return_value=mock_client)
    # Ensure Evaluator thinks it has an API key
    mocker.patch.dict(os.environ, {"ANTHROPIC_API_KEY": "dummy"})
    return mock_client


@pytest.fixture
def temp_db(tmp_path):
    # Use a temporary file for DB tests
    db_path = tmp_path / "test_evaluations.db"
    db = EvaluationDB(db_path=str(db_path))
    return db
