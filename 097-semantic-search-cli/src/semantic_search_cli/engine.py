import os
from typing import Any, Dict, List, Tuple

import chromadb
import numpy as np
from sentence_transformers import SentenceTransformer

from .config import CHROMA_DB_PATH, MODEL_NAME

# Batch size for processing documents
BATCH_SIZE = 64


class SemanticEngine:
    def __init__(
        self, db_path: str = CHROMA_DB_PATH, model_name: str = MODEL_NAME
    ) -> None:
        # Ensure directory exists
        os.makedirs(db_path, exist_ok=True)
        self.client = chromadb.PersistentClient(path=db_path)
        self.collection = self.client.get_or_create_collection(name="documents")
        # Load model only when needed? No, load on init for now.
        # This might be slow on first run.
        self.model = SentenceTransformer(model_name)

    def index_documents(self, documents: List[Tuple[str, str]]) -> None:
        """
        Index a list of documents.
        documents: List of (filepath, content) tuples.
        """
        if not documents:
            return

        total_docs = len(documents)

        for i in range(0, total_docs, BATCH_SIZE):
            batch = documents[i : i + BATCH_SIZE]
            ids = [doc[0] for doc in batch]
            contents = [doc[1] for doc in batch]
            # Helper to satisfy mypy for metadata type
            metadatas: List[Dict[str, Any]] = [{"source": doc[0]} for doc in batch]

            # Generate embeddings
            # SentenceTransformer.encode returns ndarray or list depending on settings.
            # We assume ndarray or list.
            embeddings_output = self.model.encode(contents)

            # Convert to list if it's numpy array,
            # because ChromaDB expects list or compatible
            if isinstance(embeddings_output, np.ndarray):
                embeddings = embeddings_output.tolist()
            else:
                embeddings = embeddings_output

            # Add to ChromaDB
            self.collection.upsert(
                ids=ids,
                documents=contents,
                embeddings=embeddings,
                metadatas=metadatas,  # type: ignore
            )

    def search(self, query: str, n_results: int = 5) -> List[Dict[str, Any]]:
        """
        Search for documents relevant to the query.
        Returns a list of results with 'id', 'score', 'content', 'metadata'.
        """
        query_embedding_output = self.model.encode([query])
        if isinstance(query_embedding_output, np.ndarray):
            query_embedding = query_embedding_output.tolist()
        else:
            query_embedding = query_embedding_output

        results = self.collection.query(
            query_embeddings=query_embedding,
            n_results=n_results,
            include=["documents", "metadatas", "distances"],
        )

        parsed_results = []
        if not results["ids"]:
            return []

        # ChromaDB returns lists of lists (one list per query)
        ids = results["ids"][0]
        distances = (
            results["distances"][0] if results["distances"] else [0.0] * len(ids)
        )
        documents = (
            results["documents"][0] if results["documents"] else [""] * len(ids)
        )
        metadatas = (
            results["metadatas"][0] if results["metadatas"] else [{}] * len(ids)
        )

        for i in range(len(ids)):
            parsed_results.append({
                "id": ids[i],
                "score": 1.0 - distances[i],  # Naive conversion
                "content": documents[i],
                "metadata": metadatas[i],
            })

        return parsed_results

    def reset(self) -> None:
        """Clear all data."""
        self.client.delete_collection("documents")
        self.collection = self.client.get_or_create_collection(name="documents")
