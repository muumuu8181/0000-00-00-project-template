from typing import Any, List, Tuple, cast
from unittest.mock import MagicMock, patch

import pytest

from semantic_search_cli.engine import SemanticEngine


@pytest.fixture
def mock_chroma_client() -> Any:
    mock_client = MagicMock()
    mock_collection = MagicMock()
    mock_client.get_or_create_collection.return_value = mock_collection
    return mock_client


@pytest.fixture
def patches(mock_chroma_client: Any, mock_sentence_transformer: Any) -> Any:
    with patch(
        "semantic_search_cli.engine.chromadb.PersistentClient",
        return_value=mock_chroma_client,
    ), patch(
        "semantic_search_cli.engine.SentenceTransformer",
        return_value=mock_sentence_transformer,
    ):
        yield


def test_engine_initialization(
    mock_chroma_client: Any, mock_sentence_transformer: Any, patches: Any
) -> None:
    engine = SemanticEngine(db_path="dummy", model_name="dummy_model")

    mock_chroma_client.get_or_create_collection.assert_called_once_with(
        name="documents"
    )
    assert engine.collection == (
        mock_chroma_client.get_or_create_collection.return_value
    )
    assert engine.model == mock_sentence_transformer


def test_index_documents(
    mock_chroma_client: Any, mock_sentence_transformer: Any, patches: Any
) -> None:
    engine = SemanticEngine(db_path="dummy", model_name="dummy_model")

    documents: List[Tuple[str, str]] = [
        ("file1.txt", "content1"),
        ("file2.txt", "content2"),
    ]
    engine.index_documents(documents)

    # Check embeddings generated
    mock_sentence_transformer.encode.assert_called()

    # Check upsert called
    upsert_mock = cast(MagicMock, engine.collection.upsert)
    upsert_mock.assert_called()
    args, kwargs = upsert_mock.call_args
    assert kwargs["ids"] == ["file1.txt", "file2.txt"]
    assert kwargs["documents"] == ["content1", "content2"]


def test_search(
    mock_chroma_client: Any, mock_sentence_transformer: Any, patches: Any
) -> None:
    engine = SemanticEngine(db_path="dummy", model_name="dummy_model")

    # Mock query result
    query_mock = cast(MagicMock, engine.collection.query)
    query_mock.return_value = {
        "ids": [["file1.txt"]],
        "distances": [[0.1]],
        "documents": [["content1"]],
        "metadatas": [[{"source": "file1.txt"}]],
    }

    results = engine.search("query", n_results=1)

    assert len(results) == 1
    assert results[0]["id"] == "file1.txt"
    assert results[0]["score"] == 0.9  # 1.0 - 0.1
    assert results[0]["content"] == "content1"


def test_reset(
    mock_chroma_client: Any, mock_sentence_transformer: Any, patches: Any
) -> None:
    engine = SemanticEngine(db_path="dummy", model_name="dummy_model")
    engine.reset()

    mock_chroma_client.delete_collection.assert_called_with("documents")
    mock_chroma_client.get_or_create_collection.assert_called_with(name="documents")
