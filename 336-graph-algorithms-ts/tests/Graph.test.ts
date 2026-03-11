import { describe, it, expect } from 'vitest';
import { Graph } from '../src/Graph';

describe('Graph', () => {
  it('should add nodes', () => {
    const graph = new Graph<string>();
    graph.addNode('A');
    expect(graph.hasNode('A')).toBe(true);
    expect(graph.getNodes()).toEqual(['A']);
  });

  it('should add edges', () => {
    const graph = new Graph<string>();
    graph.addEdge('A', 'B');
    expect(graph.hasNode('A')).toBe(true);
    expect(graph.hasNode('B')).toBe(true);
    const neighbors = graph.getNeighbors('A');
    expect(neighbors).toHaveLength(1);
    expect(neighbors[0].node).toBe('B');
  });

  it('should handle undirected edges', () => {
    const graph = new Graph<string>(false);
    graph.addEdge('A', 'B');
    const neighborsA = graph.getNeighbors('A');
    const neighborsB = graph.getNeighbors('B');
    expect(neighborsA).toHaveLength(1);
    expect(neighborsA[0].node).toBe('B');
    expect(neighborsB).toHaveLength(1);
    expect(neighborsB[0].node).toBe('A');
  });

  it('should return empty list for non-existent node neighbors', () => {
    const graph = new Graph<string>();
    expect(graph.getNeighbors('Z')).toEqual([]);
  });
});
