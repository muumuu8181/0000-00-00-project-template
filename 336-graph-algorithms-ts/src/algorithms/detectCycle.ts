import { Graph } from '../Graph';

/**
 * Detects if a cycle exists in the graph.
 * Handles both directed and undirected graphs.
 *
 * @param graph The graph to check.
 * @returns True if a cycle exists, false otherwise.
 */
export function detectCycle<T>(graph: Graph<T>): boolean {
  if (graph.isDirected) {
    return detectCycleDirected(graph);
  } else {
    return detectCycleUndirected(graph);
  }
}

function detectCycleDirected<T>(graph: Graph<T>): boolean {
  const visited = new Set<T>();
  const recursionStack = new Set<T>();

  for (const node of graph.getNodes()) {
    if (dfs(node, graph, visited, recursionStack)) {
      return true;
    }
  }
  return false;
}

function dfs<T>(node: T, graph: Graph<T>, visited: Set<T>, recursionStack: Set<T>): boolean {
  if (recursionStack.has(node)) return true;
  if (visited.has(node)) return false;

  visited.add(node);
  recursionStack.add(node);

  for (const edge of graph.getNeighbors(node)) {
    if (dfs(edge.node, graph, visited, recursionStack)) {
      return true;
    }
  }

  recursionStack.delete(node);
  return false;
}

function detectCycleUndirected<T>(graph: Graph<T>): boolean {
  const visited = new Set<T>();

  for (const node of graph.getNodes()) {
    if (!visited.has(node)) {
      if (dfsUndirected(node, null, graph, visited)) {
        return true;
      }
    }
  }
  return false;
}

function dfsUndirected<T>(node: T, parent: T | null, graph: Graph<T>, visited: Set<T>): boolean {
  visited.add(node);

  for (const edge of graph.getNeighbors(node)) {
    if (!visited.has(edge.node)) {
      if (dfsUndirected(edge.node, node, graph, visited)) {
        return true;
      }
    } else if (edge.node !== parent) {
      return true;
    }
  }
  return false;
}
