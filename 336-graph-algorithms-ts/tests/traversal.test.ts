import { describe, it, expect } from 'vitest';
import { Graph } from '../src/Graph';
import { bfs } from '../src/algorithms/bfs';
import { dfs } from '../src/algorithms/dfs';

describe('Graph Traversal', () => {
  const createGraph = () => {
    const g = new Graph<string>();
    g.addEdge('A', 'B');
    g.addEdge('A', 'C');
    g.addEdge('B', 'D');
    g.addEdge('C', 'E');
    g.addEdge('D', 'F');
    g.addEdge('E', 'F');
    return g;
  };

  describe('BFS', () => {
    it('should traverse in breadth-first order', () => {
      const g = createGraph();
      const path = bfs(g, 'A');
      // A is definitely first.
      expect(path[0]).toBe('A');
      // Should visit all connected nodes.
      expect(path).toContain('F');
      expect(path.length).toBe(6);

      // Specific order check: level 0 (A), level 1 (B, C), level 2 (D, E), level 3 (F)
      // B and C come after A but before D and E.
      const idxA = path.indexOf('A');
      const idxB = path.indexOf('B');
      const idxC = path.indexOf('C');
      const idxD = path.indexOf('D');
      const idxE = path.indexOf('E');
      const idxF = path.indexOf('F');

      expect(idxB).toBeGreaterThan(idxA);
      expect(idxC).toBeGreaterThan(idxA);

      expect(idxD).toBeGreaterThan(Math.min(idxB, idxC)); // D connected to B
      expect(idxE).toBeGreaterThan(Math.min(idxB, idxC)); // E connected to C

      expect(idxF).toBeGreaterThan(idxD);
      expect(idxF).toBeGreaterThan(idxE);
    });

    it('should return empty for non-existent start node', () => {
      const g = new Graph<string>();
      expect(bfs(g, 'Z')).toEqual([]);
    });

    it('should handle single node', () => {
      const g = new Graph<string>();
      g.addNode('A');
      expect(bfs(g, 'A')).toEqual(['A']);
    });
  });

  describe('DFS', () => {
    it('should traverse in depth-first order', () => {
      const g = createGraph();
      const path = dfs(g, 'A');
      expect(path[0]).toBe('A');
      expect(path).toContain('F');
      expect(path.length).toBe(6);
    });
  });
});
