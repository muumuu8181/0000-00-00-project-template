# Graph Algorithms Library (Python)

A comprehensive Python library for graph algorithms, implemented with strict typing and clean architecture.

## Features

- **Graph Support**: Directed, Undirected, Weighted graphs.
- **Traversal**: BFS, DFS (iterative implementations).
- **Pathfinding**: Dijkstra, A* (A-Star).
- **Structural Analysis**: Topological Sort, Cycle Detection, Strongly Connected Components (Tarjan's).
- **Type Safety**: Fully typed with `mypy` strict mode.

## Installation

### Prerequisites
- Python 3.9+

### Install from source
```bash
git clone <repository_url>
cd 333-graph-algorithms-py
make install
```

## Usage

### Creating a Graph

```python
from src.graph import Graph

# Directed Graph
g = Graph(directed=True)
g.add_edge("A", "B", weight=1.5)
g.add_edge("B", "C")

# Undirected Graph
ug = Graph(directed=False)
ug.add_edge("X", "Y")
```

### Traversal (BFS / DFS)

```python
from src.algorithms.traversal import bfs, dfs

# BFS
for node in bfs(g, "A"):
    print(node)

# DFS
for node in dfs(g, "A"):
    print(node)
```

### Pathfinding (Dijkstra / A*)

```python
from src.algorithms.pathfinding import dijkstra, a_star

# Dijkstra
distances = dijkstra(g, "A")
print(f"Distance to C: {distances['C']}")

# A*
def heuristic(u, v):
    return 0 # Implement your heuristic

path = a_star(g, "A", "C", heuristic)
print(f"Path: {path}")
```

### Structural Analysis

```python
from src.algorithms.structural import topological_sort, detect_cycle, scc_tarjan

# Topological Sort
try:
    order = topological_sort(g)
    print(f"Topological Order: {order}")
except ValueError as e:
    print(e)

# Cycle Detection
has_cycle = detect_cycle(g)

# Strongly Connected Components
sccs = scc_tarjan(g)
print(f"SCCs: {sccs}")
```

## Development

- **Test**: `make test`
- **Lint**: `make lint`
- **Format**: `make format`
- **Type Check**: `make typecheck` (part of lint)
