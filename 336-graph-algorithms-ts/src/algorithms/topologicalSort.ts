import { Graph } from '../Graph';

/**
 * Performs a topological sort on a Directed Acyclic Graph (DAG).
 *
 * @param graph The graph to sort.
 * @returns An array of nodes in topological order.
 * @throws Error if the graph is undirected or contains a cycle.
 */
export function topologicalSort<T>(graph: Graph<T>): T[] {
  if (!graph.isDirected) {
    throw new Error('Topological sort is only defined for directed graphs.');
  }

  const inDegree = new Map<T, number>();
  const nodes = graph.getNodes();

  nodes.forEach((node) => inDegree.set(node, 0));

  nodes.forEach((node) => {
    graph.getNeighbors(node).forEach((edge) => {
      inDegree.set(edge.node, (inDegree.get(edge.node) || 0) + 1);
    });
  });

  const queue: T[] = [];
  nodes.forEach((node) => {
    if (inDegree.get(node) === 0) {
      queue.push(node);
    }
  });

  const result: T[] = [];

  while (queue.length > 0) {
    const u = queue.shift()!;
    result.push(u);

    graph.getNeighbors(u).forEach((edge) => {
      const v = edge.node;
      inDegree.set(v, (inDegree.get(v) || 0) - 1);
      if (inDegree.get(v) === 0) {
        queue.push(v);
      }
    });
  }

  if (result.length !== nodes.length) {
    throw new Error('Graph has a cycle, topological sort not possible.');
  }

  return result;
}
