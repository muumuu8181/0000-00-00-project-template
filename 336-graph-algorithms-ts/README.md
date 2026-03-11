# 336-graph-algorithms-ts

A robust Graph Algorithm library implemented in TypeScript. Features generic node types, strict typing, and comprehensive tests.

## Features

- **Generic Graph Implementation**: Supports any node type (string, number, etc.) compatible with Map keys.
- **Algorithms**:
  - Breadth-First Search (BFS)
  - Depth-First Search (DFS)
  - Dijkstra's Shortest Path
  - Cycle Detection (Directed & Undirected)
  - Topological Sort (Kahn's Algorithm)
- **Quality**: 100% test coverage, strict TypeScript, linted with ESLint + Prettier.

## Installation

```bash
npm install
npm run build
```

## Usage

### Basic Graph

```typescript
import { Graph, bfs, dfs } from './src';

const graph = new Graph<string>(); // Directed by default
graph.addEdge('A', 'B');
graph.addEdge('A', 'C');
graph.addEdge('B', 'D');

// BFS Traversal
const path = bfs(graph, 'A');
console.log(path); // ['A', 'B', 'C', 'D']
```

### Dijkstra's Algorithm

```typescript
import { Graph, dijkstra } from './src';

const graph = new Graph<string>();
graph.addEdge('A', 'B', 1);
graph.addEdge('B', 'C', 2);
graph.addEdge('A', 'C', 10);

const { distances, previous } = dijkstra(graph, 'A');
console.log(distances.get('C')); // 3
```

### Topological Sort

```typescript
import { Graph, topologicalSort } from './src';

const graph = new Graph<string>(true); // Must be directed
graph.addEdge('A', 'B');
graph.addEdge('B', 'C');

const sorted = topologicalSort(graph);
console.log(sorted); // ['A', 'B', 'C']
```

## API

### `Graph<T>`

- `constructor(isDirected: boolean = true)`: Creates a new graph.
- `addNode(node: T): void`: Adds a node.
- `addEdge(source: T, destination: T, weight?: number): void`: Adds an edge.
- `getNodes(): T[]`: Returns all nodes.
- `getNeighbors(node: T): Edge<T>[]`: Returns neighbors of a node.

### Algorithms

- `bfs<T>(graph: Graph<T>, startNode: T): T[]`
- `dfs<T>(graph: Graph<T>, startNode: T): T[]`
- `dijkstra<T>(graph: Graph<T>, startNode: T): { distances: Map<T, number>, previous: Map<T, T | null> }`
- `detectCycle<T>(graph: Graph<T>): boolean`
- `topologicalSort<T>(graph: Graph<T>): T[]`

## Development

- `make install`: Install dependencies.
- `make build`: Build the project.
- `make test`: Run tests.
- `make lint`: Run linter.
