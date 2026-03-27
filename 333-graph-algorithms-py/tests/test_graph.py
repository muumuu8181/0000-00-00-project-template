from src.graph import Graph

def test_add_node():
    g = Graph()
    g.add_node("A")
    assert "A" in g
    assert len(g) == 1

def test_add_edge_directed():
    g = Graph(directed=True)
    g.add_edge("A", "B", 2.0)
    assert "A" in g
    assert "B" in g
    assert g.get_weight("A", "B") == 2.0
    assert g.get_weight("B", "A") is None
    assert list(g.get_neighbors("A")) == ["B"]
    assert list(g.get_neighbors("B")) == []

def test_add_edge_undirected():
    g = Graph(directed=False)
    g.add_edge("A", "B", 2.0)
    assert "A" in g
    assert "B" in g
    assert g.get_weight("A", "B") == 2.0
    assert g.get_weight("B", "A") == 2.0
    assert list(g.get_neighbors("A")) == ["B"]
    assert list(g.get_neighbors("B")) == ["A"]

def test_non_existent_node():
    g = Graph()
    assert list(g.get_neighbors("Z")) == []
    assert g.get_weight("A", "Z") is None
