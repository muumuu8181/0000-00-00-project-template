import numpy as np
from typing import List
from sentence_transformers import SentenceTransformer
from src.models import Example


class EmbeddingEngine:
    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model_name = model_name
        self._model = None

    @property
    def model(self):
        if self._model is None:
            self._model = SentenceTransformer(self.model_name)
        return self._model

    def encode(self, text: str) -> List[float]:
        embedding = self.model.encode(text)
        return embedding.tolist()

    def calculate_similarity(
        self, embedding1: List[float], embedding2: List[float]
    ) -> float:
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        if np.linalg.norm(vec1) == 0 or np.linalg.norm(vec2) == 0:
            return 0.0
        return np.dot(vec1, vec2) / (np.linalg.norm(vec1) * np.linalg.norm(vec2))


class ExampleSelector:
    def __init__(self, engine: EmbeddingEngine):
        self.engine = engine

    def select_best_examples(
        self, query: str, examples: List[Example], k: int = 3
    ) -> List[Example]:
        if not examples:
            return []

        query_embedding = self.engine.encode(query)
        scored_examples = []

        for example in examples:
            if example.embedding:
                similarity = self.engine.calculate_similarity(
                    query_embedding, example.embedding
                )
                scored_examples.append((similarity, example))

        # Sort by similarity descending
        scored_examples.sort(key=lambda x: x[0], reverse=True)

        return [ex for _, ex in scored_examples[:k]]
