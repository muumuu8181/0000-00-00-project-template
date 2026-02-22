import pytest
import sys
import os

# Ensure src is importable
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.graph import Graph

@pytest.fixture
def directed_graph():
    g = Graph(directed=True)
    g.add_edge("A", "B")
    g.add_edge("B", "C")
    g.add_edge("A", "D")
    g.add_edge("B", "E")
    return g

@pytest.fixture
def undirected_graph():
    g = Graph(directed=False)
    g.add_edge("A", "B")
    g.add_edge("B", "C")
    return g

@pytest.fixture
def weighted_graph():
    g = Graph(directed=True)
    g.add_edge("A", "B", 1.0)
    g.add_edge("B", "C", 2.0)
    g.add_edge("A", "C", 10.0)
    return g
