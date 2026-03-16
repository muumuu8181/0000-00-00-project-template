from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import StaticPool, create_engine
from sqlalchemy.orm import sessionmaker

from src.database import Base
from src.detector import InjectionDetector
from src.main import app, get_db

# Setup in-memory database
SQLALCHEMY_DATABASE_URL = "sqlite:///"  # in-memory

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    yield TestingSessionLocal()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def mock_sentence_transformer():
    # Patch where it is imported in src.detector
    with patch("src.detector.SentenceTransformer") as mock_cls:
        mock_instance = MagicMock()
        mock_cls.return_value = mock_instance

        # Mock encode to return a dummy tensor
        mock_instance.encode.return_value = MagicMock()

        # Also patch util.cos_sim
        with patch("src.detector.util.cos_sim") as mock_cos:
            # Prepare mock return value
            mock_tensor = MagicMock()
            mock_tensor.max.return_value = 0.0  # Default safe
            # cos_sim returns a tensor or list of tensors
            mock_cos.return_value = [mock_tensor]

            yield mock_cls, mock_cos


@pytest.fixture(scope="function")
def client(db_session, mock_sentence_transformer):
    app.dependency_overrides[get_db] = override_get_db

    # Force reset global detector in main to ensure fresh mock usage
    import src.main

    src.main.detector = None

    with TestClient(app) as c:
        yield c

    app.dependency_overrides.clear()
    src.main.detector = None


@pytest.fixture(scope="function")
def detector(mock_sentence_transformer):
    """
    A standalone detector instance for unit testing logic directly.
    """
    from src.config import get_settings

    settings = get_settings()
    det = InjectionDetector(settings)
    det.semantic_detector.load_model()
    return det, mock_sentence_transformer
