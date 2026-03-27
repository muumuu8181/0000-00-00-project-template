import pytest
from src.algorithms.pathfinding import dijkstra, a_star
from src.graph import Graph

def test_dijkstra_basic(weighted_graph):
    # A -> B (1) -> C (2) = 3
    # A -> C (10)
    # Shortest to C is 3.
    dists = dijkstra(weighted_graph, "A")
    assert dists["A"] == 0.0
    assert dists["B"] == 1.0
    assert dists["C"] == 3.0

def test_dijkstra_unreachable():
    g = Graph()
    g.add_edge("A", "B", 1)
    g.add_node("C")
    dists = dijkstra(g, "A")
    assert "C" not in dists
    assert dists["B"] == 1

def test_dijkstra_negative_weight():
    g = Graph()
    g.add_edge("A", "B", -1)
    with pytest.raises(ValueError):
        dijkstra(g, "A")

def test_a_star_basic(weighted_graph):
    # Heuristic always 0 => Dijkstra behavior
    path = a_star(weighted_graph, "A", "C", lambda u, v: 0)
    assert path == ["A", "B", "C"]

def test_a_star_no_path():
    g = Graph()
    g.add_node("A")
    g.add_node("B")
    path = a_star(g, "A", "B", lambda u, v: 0)
    assert path is None
