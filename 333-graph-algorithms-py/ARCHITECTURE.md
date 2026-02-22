# Architecture and Design

This document details the architectural decisions and internal logic of the graph algorithms library.

## Core Data Structures

### Graph (`src/graph.py`)
- **Representation**: Adjacency List using `Dict[T, Dict[T, float]]`.
- **Complexity**:
  - `add_node`: $O(1)$
  - `add_edge`: $O(1)$
  - `get_neighbors`: $O(1)$ to retrieve iterator.
  - `get_weight`: $O(1)$ average case.
- **Generics**: Uses `typing.Generic[T]` where `T` must be `Hashable`.

## Algorithms

### Traversal (`src/algorithms/traversal.py`)

#### Breadth-First Search (BFS)
- **Implementation**: Iterative using `collections.deque`.
- **Complexity**: $O(V + E)$ time, $O(V)$ space.
- **Features**: Returns a generator for memory efficiency.

#### Depth-First Search (DFS)
- **Implementation**: Iterative using a list as a stack.
- **Complexity**: $O(V + E)$ time, $O(V)$ space.
- **Features**: Iterative approach avoids recursion depth limits.

### Pathfinding (`src/algorithms/pathfinding.py`)

#### Dijkstra's Algorithm
- **Implementation**: Priority Queue using `heapq`.
- **Complexity**: $O((V + E) \log V)$ time.
- **Data Structure**: `heapq` stores `(distance, unique_id, node)`. `unique_id` handles tie-breaking for non-comparable node types.

#### A* (A-Star) Algorithm
- **Implementation**: Priority Queue using `heapq`.
- **Complexity**: Depends on heuristic. Worst case same as Dijkstra.
- **Heuristic**: User-provided callable `(u, v) -> float`.

### Structural Analysis (`src/algorithms/structural.py`)

#### Topological Sort
- **Implementation**: Kahn's Algorithm (in-degree based).
- **Complexity**: $O(V + E)$ time, $O(V)$ space.
- **Constraint**: Only for Directed Acyclic Graphs (DAG). Detects cycles and raises `ValueError`.

#### Cycle Detection
- **Directed**: DFS with recursion stack tracking. $O(V + E)$.
- **Undirected**: DFS checking back-edges to non-parent visited nodes. $O(V + E)$.

#### Strongly Connected Components (SCC)
- **Implementation**: Tarjan's Algorithm.
- **Complexity**: $O(V + E)$ time.
- **Mechanism**: DFS with `low_link` values and stack tracking.
