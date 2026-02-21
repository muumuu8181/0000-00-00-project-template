import numpy as np
from unittest.mock import MagicMock
from src.engine import EmbeddingEngine, ExampleSelector
from src.models import Example


def test_embedding_engine_encode():
    mock_model = MagicMock()
    mock_model.encode.return_value = np.array([0.1, 0.2, 0.3])

    engine = EmbeddingEngine()
    engine._model = mock_model

    embedding = engine.encode("test")
    assert embedding == [0.1, 0.2, 0.3]
    mock_model.encode.assert_called_with("test")


def test_similarity_calculation():
    engine = EmbeddingEngine()
    sim = engine.calculate_similarity([1, 0], [1, 0])
    assert np.isclose(sim, 1.0)

    sim = engine.calculate_similarity([1, 0], [0, 1])
    assert np.isclose(sim, 0.0)


def test_example_selector():
    engine = EmbeddingEngine()
    engine.encode = MagicMock(return_value=[1, 0])
    engine.calculate_similarity = MagicMock(
        side_effect=[1.0, 0.0]
    )  # First matches perfectly, second orthogonal

    ex1 = Example(input_text="A", output_text="B", embedding=[1, 0])
    ex2 = Example(input_text="C", output_text="D", embedding=[0, 1])

    selector = ExampleSelector(engine)
    results = selector.select_best_examples("query", [ex1, ex2], k=1)

    assert len(results) == 1
    assert results[0] == ex1
