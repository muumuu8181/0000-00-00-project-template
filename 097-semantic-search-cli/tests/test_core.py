import pytest
from unittest.mock import MagicMock, patch
from src.core import DocumentProcessor, SearchEngine

def test_document_processor(tmp_path):
    # Create some dummy files
    d = tmp_path / "docs"
    d.mkdir()
    p1 = d / "hello.txt"
    p1.write_text("Hello world", encoding="utf-8")
    p2 = d / "code.py"
    p2.write_text("print('hello')", encoding="utf-8")
    p3 = d / "ignore.bin"
    p3.write_bytes(b"\x00\x01")

    # Create a git directory to ignore
    git_dir = d / ".git"
    git_dir.mkdir()
    p4 = git_dir / "config"
    p4.write_text("core", encoding="utf-8")

    docs = DocumentProcessor.process_directory(str(d))

    assert len(docs) == 2
    filenames = {doc['metadata']['filename'] for doc in docs}
    assert "hello.txt" in filenames
    assert "code.py" in filenames
    assert "ignore.bin" not in filenames
    assert "config" not in filenames

def test_document_processor_invalid_dir():
    with pytest.raises(ValueError):
        DocumentProcessor.process_directory("nonexistent_path")

@patch("src.core.chromadb.PersistentClient")
@patch("src.core.embedding_functions.SentenceTransformerEmbeddingFunction")
def test_search_engine_init(mock_emb, mock_client):
    SearchEngine(db_path="test_db", model_name="test_model")
    mock_client.assert_called_once()
    args, kwargs = mock_client.call_args
    assert kwargs['path'] == "test_db"
    assert kwargs['settings'].anonymized_telemetry is False
    mock_emb.assert_called_once_with(model_name="test_model")

@patch("src.core.chromadb.PersistentClient")
@patch("src.core.embedding_functions.SentenceTransformerEmbeddingFunction")
def test_search_engine_index(mock_emb, mock_client):
    mock_collection = MagicMock()
    mock_client.return_value.get_or_create_collection.return_value = mock_collection

    engine = SearchEngine()
    docs = [{'id': '1', 'text': 'test', 'metadata': {'filename': 't.txt', 'path': '/tmp/t.txt'}}]
    count = engine.index_documents(docs)

    assert count == 1
    mock_collection.add.assert_called_once()
    args, kwargs = mock_collection.add.call_args
    assert kwargs['ids'] == ['1']
    assert kwargs['documents'] == ['test']
    assert kwargs['metadatas'] == [{'filename': 't.txt', 'path': '/tmp/t.txt'}]

@patch("src.core.chromadb.PersistentClient")
@patch("src.core.embedding_functions.SentenceTransformerEmbeddingFunction")
def test_search_engine_search(mock_emb, mock_client):
    mock_collection = MagicMock()
    mock_client.return_value.get_or_create_collection.return_value = mock_collection

    # Mock return from query
    mock_collection.query.return_value = {
        'ids': [['1']],
        'documents': [['test content']],
        'metadatas': [[{'filename': 't.txt'}]],
        'distances': [[0.1]]
    }

    engine = SearchEngine()
    results = engine.search("query")

    assert len(results) == 1
    assert results[0]['id'] == '1'
    assert results[0]['text'] == 'test content'
    assert results[0]['distance'] == 0.1
