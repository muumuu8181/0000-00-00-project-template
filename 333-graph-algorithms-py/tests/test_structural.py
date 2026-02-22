import pytest
from src.algorithms.structural import topological_sort, detect_cycle, scc_tarjan
from src.graph import Graph

def test_topological_sort_basic(directed_graph):
    # A -> B -> C
    # |    |
    # v    v
    # D    E
    # Constraints:
    # A before B, D.
    # B before C, E.
    topo = topological_sort(directed_graph)
    assert topo.index("A") < topo.index("B")
    assert topo.index("A") < topo.index("D")
    assert topo.index("B") < topo.index("C")
    assert topo.index("B") < topo.index("E")

def test_topological_sort_cycle():
    g = Graph(directed=True)
    g.add_edge("A", "B")
    g.add_edge("B", "A")
    with pytest.raises(ValueError):
        topological_sort(g)

def test_topological_sort_undirected():
    g = Graph(directed=False)
    with pytest.raises(ValueError):
        topological_sort(g)

def test_detect_cycle_directed():
    g = Graph(directed=True)
    g.add_edge("A", "B")
    g.add_edge("B", "C")
    assert not detect_cycle(g)

    g.add_edge("C", "A")
    assert detect_cycle(g)

def test_detect_cycle_undirected():
    g = Graph(directed=False)
    g.add_edge("A", "B")
    g.add_edge("B", "C")
    assert not detect_cycle(g)

    g.add_edge("C", "A") # Cycle A-B-C-A
    assert detect_cycle(g)

def test_scc_tarjan():
    # A -> B -> A (SCC 1)
    # B -> C
    # C -> C (SCC 2)
    g = Graph(directed=True)
    g.add_edge("A", "B")
    g.add_edge("B", "A")
    g.add_edge("B", "C")
    g.add_edge("C", "C")

    sccs = scc_tarjan(g)
    # Expect {A, B}, {C}
    # Result is list of lists
    sccs_sets = [set(component) for component in sccs]
    assert {"A", "B"} in sccs_sets
    assert {"C"} in sccs_sets
    assert len(sccs) == 2

def test_scc_undirected():
    g = Graph(directed=False)
    with pytest.raises(ValueError):
        scc_tarjan(g)
