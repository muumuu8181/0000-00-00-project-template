from src.algorithms.traversal import bfs, dfs
from src.graph import Graph

def test_bfs(directed_graph):
    # A -> B -> C
    # |    |
    # v    v
    # D    E
    # Order depends on neighbors order. Assuming B, D for A.
    # A -> B -> D.
    # B -> C, E.
    # Queue: [A] -> [B, D] -> [D, C, E] -> [C, E] -> [E] -> []
    # Order: A, B, D, C, E (or similar depending on insertion order)

    nodes = list(bfs(directed_graph, "A"))
    assert nodes[0] == "A"
    assert set(nodes[1:3]) == {"B", "D"}
    assert set(nodes[3:]) == {"C", "E"}
    assert len(nodes) == 5

def test_dfs(directed_graph):
    # A -> B -> C
    # |    |
    # v    v
    # D    E
    # DFS should go deep.
    # A -> B -> C. Backtrack to B -> E. Backtrack to A -> D.
    # Order: A, B, C, E, D (if B is visited before D)
    # Or A, D, B, C, E (if D visited before B)

    nodes = list(dfs(directed_graph, "A"))
    assert nodes[0] == "A"
    # Verify reachable
    assert set(nodes) == {"A", "B", "C", "D", "E"}

def test_bfs_disconnected():
    g = Graph()
    g.add_node("A")
    g.add_node("B")
    nodes = list(bfs(g, "A"))
    assert nodes == ["A"]

def test_dfs_disconnected():
    g = Graph()
    g.add_node("A")
    g.add_node("B")
    nodes = list(dfs(g, "A"))
    assert nodes == ["A"]
