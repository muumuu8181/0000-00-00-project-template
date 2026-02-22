import { Graph } from '../Graph';
import { PriorityQueue } from '../utils/PriorityQueue';

/**
 * Implementation of Dijkstra's algorithm to find shortest paths from a source node.
 *
 * @param graph The graph to traverse.
 * @param startNode The starting node.
 * @returns An object containing `distances` (Map<T, number>) and `previous` (Map<T, T | null>) nodes.
 * @throws Error if the start node does not exist or if negative weights are encountered.
 */
export function dijkstra<T>(
  graph: Graph<T>,
  startNode: T,
): { distances: Map<T, number>; previous: Map<T, T | null> } {
  const distances = new Map<T, number>();
  const previous = new Map<T, T | null>();
  const pq = new PriorityQueue<T>();

  if (!graph.hasNode(startNode)) {
    throw new Error(`Node ${String(startNode)} does not exist in the graph.`);
  }

  // Initialize all nodes
  for (const node of graph.getNodes()) {
    if (node === startNode) {
      distances.set(node, 0);
      pq.enqueue(node, 0);
    } else {
      distances.set(node, Infinity);
      previous.set(node, null);
    }
  }

  while (!pq.isEmpty()) {
    const { node: u, priority: distU } = pq.dequeue()!;

    if (distU > (distances.get(u) ?? Infinity)) continue;

    const neighbors = graph.getNeighbors(u);
    for (const edge of neighbors) {
      const v = edge.node;
      const weight = edge.weight;

      if (weight < 0) {
        throw new Error("Dijkstra's algorithm does not support negative edge weights.");
      }

      const alt = distU + weight;
      if (alt < (distances.get(v) ?? Infinity)) {
        distances.set(v, alt);
        previous.set(v, u);
        pq.enqueue(v, alt);
      }
    }
  }

  return { distances, previous };
}
