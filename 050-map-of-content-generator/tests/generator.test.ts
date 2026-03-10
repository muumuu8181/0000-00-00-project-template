import { describe, it, expect, beforeEach } from 'vitest';
import { GraphEngine } from '../src/core/graph';
import { MocGenerator } from '../src/core/generator';
import { Cluster, Note } from '../src/types';

describe('MocGenerator', () => {
  let graph: GraphEngine;

  beforeEach(() => {
    graph = new GraphEngine();
  });

  it('generates markdown for a simple cluster with center', () => {
    // Setup graph
    const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['B'], backlinks: ['B'] };
    const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: ['A'], backlinks: ['A'] };
    graph.addNote(noteA);
    graph.addNote(noteB);

    const cluster: Cluster = {
      id: '1',
      nodes: ['A', 'B'],
      centerNodeId: 'A',
      type: 'component'
    };

    const markdown = MocGenerator.generate(cluster, graph);

    // Check Title
    expect(markdown).toContain('# Map of Content: A');

    // Check Central Topic section
    expect(markdown).toContain('## Central Topic');
    expect(markdown).toContain('[[A]]');

    // Check Related Notes section
    expect(markdown).toContain('## Related Notes');
    expect(markdown).toContain('- [[B]]');

    // Center node should not be in related notes list
    expect(markdown).not.toContain('- [[A]]');
  });

  it('generates markdown for a cluster without clear center', () => {
    const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['B'], backlinks: [] };
    const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: ['A'], backlinks: [] };
    graph.addNote(noteA);
    graph.addNote(noteB);

    const cluster: Cluster = {
      id: 'cluster-1',
      nodes: ['A', 'B'],
      centerNodeId: undefined, // No center
      type: 'component'
    };

    const markdown = MocGenerator.generate(cluster, graph);

    expect(markdown).toContain('# Map of Content: Cluster cluster-1');
    expect(markdown).not.toContain('## Central Topic');
    expect(markdown).toContain('## Related Notes');
    expect(markdown).toContain('- [[A]]');
    expect(markdown).toContain('- [[B]]');
  });

  it('sorts related notes alphabetically', () => {
    const noteA: Note = { id: 'Center', content: '', filepath: '', tags: [], links: [], backlinks: [] };
    const noteZ: Note = { id: 'Z', content: '', filepath: '', tags: [], links: [], backlinks: [] };
    const noteC: Note = { id: 'C', content: '', filepath: '', tags: [], links: [], backlinks: [] };

    graph.addNote(noteA);
    graph.addNote(noteZ);
    graph.addNote(noteC);

    const cluster: Cluster = {
      id: '1',
      nodes: ['Center', 'Z', 'C'],
      centerNodeId: 'Center',
      type: 'component'
    };

    const markdown = MocGenerator.generate(cluster, graph);

    const indexC = markdown.indexOf('- [[C]]');
    const indexZ = markdown.indexOf('- [[Z]]');

    expect(indexC).toBeGreaterThan(-1);
    expect(indexZ).toBeGreaterThan(-1);
    expect(indexC).toBeLessThan(indexZ);
  });
});
