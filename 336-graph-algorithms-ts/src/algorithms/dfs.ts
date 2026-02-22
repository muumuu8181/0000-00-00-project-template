import { Graph } from '../Graph';

/**
 * Performs a Depth-First Search (DFS) starting from the given node.
 * Returns an array of nodes in the order they were visited (pre-order).
 *
 * @param graph The graph to traverse.
 * @param startNode The starting node.
 * @returns An array of visited nodes.
 */
export function dfs<T>(graph: Graph<T>, startNode: T): T[] {
  const result: T[] = [];
  const visited = new Set<T>();

  if (!graph.hasNode(startNode)) {
    return [];
  }

  function traverse(node: T) {
    visited.add(node);
    result.push(node);

    const neighbors = graph.getNeighbors(node);
    for (const edge of neighbors) {
      if (!visited.has(edge.node)) {
        traverse(edge.node);
      }
    }
  }

  traverse(startNode);
  return result;
}
