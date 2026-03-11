# Architecture & Design

## Data Structures

### Adjacency List

The `Graph<T>` class uses an **Adjacency List** implemented as a `Map<T, Edge<T>[]>` to store the graph.

- **Why Map?** Allows for generic node types (string, number, symbol) and O(1) average lookup.
- **Space Complexity:** O(V + E), where V is the number of vertices and E is the number of edges.

### Priority Queue

A **Binary Min-Heap** is implemented in `PriorityQueue<T>` to support Dijkstra's algorithm efficiently.

- **Enqueue:** O(log N)
- **Dequeue:** O(log N)

## Algorithms

### Breadth-First Search (BFS)

- **Implementation:** Iterative using a Queue.
- **Time Complexity:** O(V + E)
- **Space Complexity:** O(V) (visited set + queue)

### Depth-First Search (DFS)

- **Implementation:** Recursive (implicitly using call stack).
- **Time Complexity:** O(V + E)
- **Space Complexity:** O(V) (recursion stack + visited set)

### Dijkstra's Algorithm

- **Implementation:** Uses a Priority Queue (Min-Heap) and lazy deletion (skipping outdated entries).
- **Time Complexity:** O((V + E) log V)
- **Space Complexity:** O(V + E) (Priority Queue size + distance map)

### Cycle Detection

- **Directed:** Uses DFS with 3 states (Unvisited, Visiting, Visited) tracked via `visited` and `recursionStack` sets.
- **Undirected:** Uses DFS tracking the `parent` of the current node to detect back-edges to visited nodes.
- **Time Complexity:** O(V + E)
- **Space Complexity:** O(V)

### Topological Sort

- **Implementation:** Kahn's Algorithm (In-degree based).
- **Time Complexity:** O(V + E)
- **Space Complexity:** O(V) (in-degree map + queue)
