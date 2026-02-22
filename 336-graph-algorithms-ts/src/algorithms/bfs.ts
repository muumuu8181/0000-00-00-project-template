import { Graph } from '../Graph';

/**
 * Performs a Breadth-First Search (BFS) starting from the given node.
 * Returns an array of nodes in the order they were visited.
 *
 * @param graph The graph to traverse.
 * @param startNode The starting node.
 * @returns An array of visited nodes.
 */
export function bfs<T>(graph: Graph<T>, startNode: T): T[] {
  const result: T[] = [];
  const visited = new Set<T>();
  const queue: T[] = [];

  if (!graph.hasNode(startNode)) {
    return [];
  }

  visited.add(startNode);
  queue.push(startNode);

  while (queue.length > 0) {
    const currentNode = queue.shift()!;
    result.push(currentNode);

    const neighbors = graph.getNeighbors(currentNode);
    for (const edge of neighbors) {
      if (!visited.has(edge.node)) {
        visited.add(edge.node);
        queue.push(edge.node);
      }
    }
  }

  return result;
}
