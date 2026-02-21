from pathlib import Path
from typing import List, Dict, Any
import chromadb
from chromadb.config import Settings
from chromadb.utils import embedding_functions

class DocumentProcessor:
    SUPPORTED_EXTENSIONS = {'.md', '.txt', '.py', '.js', '.ts', '.html', '.css', '.json', '.yaml', '.yml'}

    @staticmethod
    def process_directory(directory_path: str) -> List[Dict[str, Any]]:
        documents = []
        path = Path(directory_path)

        if not path.exists():
            raise ValueError(f"Directory not found: {directory_path}")

        for file_path in path.rglob('*'):
            if file_path.is_file() and file_path.suffix in DocumentProcessor.SUPPORTED_EXTENSIONS:
                try:
                    # Ignore git directories
                    if '.git' in file_path.parts:
                        continue

                    content = file_path.read_text(encoding='utf-8', errors='ignore')
                    if content.strip():
                        documents.append({
                            'id': str(file_path),
                            'text': content,
                            'metadata': {'filename': file_path.name, 'path': str(file_path)}
                        })
                except Exception:
                    # Skip files that can't be read
                    continue

        return documents

class SearchEngine:
    def __init__(self, db_path: str = "./chroma_db", model_name: str = "all-MiniLM-L6-v2"):
        self.client = chromadb.PersistentClient(
            path=db_path,
            settings=Settings(anonymized_telemetry=False)
        )
        self.embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(model_name=model_name)
        self.collection = self.client.get_or_create_collection(
            name="documents",
            embedding_function=self.embedding_fn
        )

    def index_documents(self, documents: List[Dict[str, Any]]) -> int:
        if not documents:
            return 0

        ids = [doc['id'] for doc in documents]
        texts = [doc['text'] for doc in documents]
        # Type hint for metadatas in add() expects specific dict types, but Any usually works.
        # However, chromadb expects metadatas to be Dict[str, Union[str, int, float, bool]]
        # My metadata is just strings, so it's fine.
        metadatas = [doc['metadata'] for doc in documents]

        # ChromaDB handles batching automatically for reasonably sized inputs,
        # but for very large inputs we might want manual batching.
        # For a CLI tool, this simple approach is usually sufficient.
        self.collection.add(
            ids=ids,
            documents=texts,
            metadatas=metadatas
        )
        return len(documents)

    def search(self, query: str, n_results: int = 5) -> List[Dict[str, Any]]:
        results = self.collection.query(
            query_texts=[query],
            n_results=n_results
        )

        parsed_results = []
        if results['ids']:
            # The results are lists of lists (one list per query). We only have one query.
            count = len(results['ids'][0])
            for i in range(count):
                item = {
                    'id': results['ids'][0][i],
                    'text': results['documents'][0][i] if results['documents'] else "",
                    'metadata': results['metadatas'][0][i] if results['metadatas'] else {},
                    'distance': results['distances'][0][i] if results['distances'] else 0.0
                }
                parsed_results.append(item)

        return parsed_results
