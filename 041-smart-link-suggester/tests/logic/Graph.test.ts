import { describe, it, expect } from 'vitest';
import { Graph } from '../../src/logic/Graph';

describe('Graph', () => {
  it('should add links correctly', () => {
    const graph = new Graph();
    graph.addLink('A', 'B');

    expect(graph.getNeighbors('A')).toContain('B');
    expect(graph.getNeighbors('B')).toContain('A'); // Because reverse link is included in neighbors
  });

  it('should calculate distance correctly', () => {
    const graph = new Graph();
    graph.addLink('A', 'B');
    graph.addLink('B', 'C');

    // A -> B -> C
    expect(graph.getDistance('A', 'C')).toBe(2);
    expect(graph.getDistance('A', 'B')).toBe(1);
    expect(graph.getDistance('A', 'A')).toBe(0);
  });

  it('should handle unreachable nodes', () => {
    const graph = new Graph();
    graph.addLink('A', 'B');
    graph.addLink('C', 'D');

    expect(graph.getDistance('A', 'D')).toBe(-1);
  });
});
