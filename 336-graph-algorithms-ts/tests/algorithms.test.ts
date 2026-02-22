import { describe, it, expect } from 'vitest';
import { Graph } from '../src/Graph';
import { dijkstra } from '../src/algorithms/dijkstra';
import { detectCycle } from '../src/algorithms/detectCycle';
import { topologicalSort } from '../src/algorithms/topologicalSort';

describe('Advanced Algorithms', () => {
  describe('Dijkstra', () => {
    it('should find shortest path', () => {
      const g = new Graph<string>();
      g.addEdge('A', 'B', 1);
      g.addEdge('B', 'C', 2);
      g.addEdge('A', 'C', 10);
      const { distances, previous } = dijkstra(g, 'A');

      expect(distances.get('C')).toBe(3); // A -> B -> C (1+2=3) vs A -> C (10)
      expect(previous.get('C')).toBe('B');
      expect(previous.get('B')).toBe('A');
    });

    it('should throw on negative weights', () => {
      const g = new Graph<string>();
      g.addEdge('A', 'B', -1);
      expect(() => dijkstra(g, 'A')).toThrow();
    });
  });

  describe('Cycle Detection', () => {
    it('should detect cycle in directed graph', () => {
      const g = new Graph<string>(true);
      g.addEdge('A', 'B');
      g.addEdge('B', 'C');
      g.addEdge('C', 'A');
      expect(detectCycle(g)).toBe(true);
    });

    it('should not detect cycle in DAG', () => {
      const g = new Graph<string>(true);
      g.addEdge('A', 'B');
      g.addEdge('B', 'C');
      expect(detectCycle(g)).toBe(false);
    });

    it('should detect cycle in undirected graph', () => {
      const g = new Graph<string>(false);
      g.addEdge('A', 'B');
      g.addEdge('B', 'C');
      g.addEdge('C', 'A');
      expect(detectCycle(g)).toBe(true);
    });

    it('should not detect cycle in tree (undirected)', () => {
      const g = new Graph<string>(false);
      g.addEdge('A', 'B');
      g.addEdge('B', 'C');
      expect(detectCycle(g)).toBe(false);
    });
  });

  describe('Topological Sort', () => {
    it('should sort DAG', () => {
      const g = new Graph<string>(true);
      g.addEdge('A', 'C');
      g.addEdge('B', 'C');
      g.addEdge('C', 'D');
      const sorted = topologicalSort(g);

      // C must be after A and B. D must be after C.
      const idxA = sorted.indexOf('A');
      const idxB = sorted.indexOf('B');
      const idxC = sorted.indexOf('C');
      const idxD = sorted.indexOf('D');

      expect(idxC).toBeGreaterThan(idxA);
      expect(idxC).toBeGreaterThan(idxB);
      expect(idxD).toBeGreaterThan(idxC);
    });

    it('should throw on cycle', () => {
      const g = new Graph<string>(true);
      g.addEdge('A', 'B');
      g.addEdge('B', 'A');
      expect(() => topologicalSort(g)).toThrow();
    });

    it('should throw on undirected graph', () => {
      const g = new Graph<string>(false);
      expect(() => topologicalSort(g)).toThrow();
    });
  });
});
