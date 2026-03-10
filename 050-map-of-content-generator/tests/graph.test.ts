import { describe, it, expect, beforeEach } from 'vitest';
import { GraphEngine } from '../src/core/graph';
import { Note } from '../src/types';

describe('GraphEngine', () => {
  let graph: GraphEngine;

  beforeEach(() => {
    graph = new GraphEngine();
  });

  describe('Note Management', () => {
    it('adds and retrieves a note', () => {
      const note: Note = { id: 'A', content: 'Test', filepath: 'A.md', tags: [], links: [], backlinks: [] };
      graph.addNote(note);
      expect(graph.getNote('A')).toEqual(note);
    });

    it('returns undefined for non-existent note', () => {
      expect(graph.getNote('NonExistent')).toBeUndefined();
    });

    it('returns all notes', () => {
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: [], backlinks: [] };
      const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: [], backlinks: [] };
      graph.addNote(noteA);
      graph.addNote(noteB);
      expect(graph.getAllNotes()).toHaveLength(2);
      expect(graph.getAllNotes()).toEqual(expect.arrayContaining([noteA, noteB]));
    });
  });

  describe('Backlinks Computation', () => {
    it('computes simple backlinks', () => {
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['B'], backlinks: [] };
      const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: [], backlinks: [] };
      graph.addNote(noteA);
      graph.addNote(noteB);

      graph.computeBacklinks();

      expect(graph.getNote('B')?.backlinks).toEqual(['A']);
      expect(graph.getNote('A')?.backlinks).toEqual([]);
    });

    it('computes multiple backlinks', () => {
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['C'], backlinks: [] };
      const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: ['C'], backlinks: [] };
      const noteC: Note = { id: 'C', content: '', filepath: '', tags: [], links: [], backlinks: [] };

      graph.addNote(noteA);
      graph.addNote(noteB);
      graph.addNote(noteC);

      graph.computeBacklinks();

      expect(graph.getNote('C')?.backlinks).toEqual(expect.arrayContaining(['A', 'B']));
    });

    it('computes circular backlinks', () => {
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['B'], backlinks: [] };
      const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: ['A'], backlinks: [] };

      graph.addNote(noteA);
      graph.addNote(noteB);

      graph.computeBacklinks();

      expect(graph.getNote('B')?.backlinks).toEqual(['A']);
      expect(graph.getNote('A')?.backlinks).toEqual(['B']);
    });

    it('handles links to non-existent notes', () => {
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['Missing'], backlinks: [] };
      graph.addNote(noteA);

      graph.computeBacklinks();
      // Should not crash and should update nothing relevant
      expect(graph.getNote('A')?.backlinks).toEqual([]);
    });
  });

  describe('Clustering (Connected Components)', () => {
    it('identifies isolated pair', () => {
      // A -> B
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['B'], backlinks: [] };
      const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: [], backlinks: [] };

      graph.addNote(noteA);
      graph.addNote(noteB);
      graph.computeBacklinks();

      const clusters = graph.getConnectedComponents();
      expect(clusters).toHaveLength(1);
      expect(clusters[0].nodes).toEqual(expect.arrayContaining(['A', 'B']));
    });

    it('identifies separate components', () => {
      // A -> B, C -> D
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: ['B'], backlinks: [] };
      const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: [], backlinks: [] };
      const noteC: Note = { id: 'C', content: '', filepath: '', tags: [], links: ['D'], backlinks: [] };
      const noteD: Note = { id: 'D', content: '', filepath: '', tags: [], links: [], backlinks: [] };

      graph.addNote(noteA);
      graph.addNote(noteB);
      graph.addNote(noteC);
      graph.addNote(noteD);
      graph.computeBacklinks();

      const clusters = graph.getConnectedComponents();
      expect(clusters).toHaveLength(2);
      // We don't know order, but size should be 2 for both.
      expect(clusters[0].nodes.length).toBe(2);
      expect(clusters[1].nodes.length).toBe(2);
    });

    it('identifies center node correctly (star topology)', () => {
      // B -> A, C -> A, D -> A (A is center)
      const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: [], backlinks: [] };
      const noteB: Note = { id: 'B', content: '', filepath: '', tags: [], links: ['A'], backlinks: [] };
      const noteC: Note = { id: 'C', content: '', filepath: '', tags: [], links: ['A'], backlinks: [] };
      const noteD: Note = { id: 'D', content: '', filepath: '', tags: [], links: ['A'], backlinks: [] };

      graph.addNote(noteA);
      graph.addNote(noteB);
      graph.addNote(noteC);
      graph.addNote(noteD);
      graph.computeBacklinks();

      const clusters = graph.getConnectedComponents();
      expect(clusters).toHaveLength(1);
      expect(clusters[0].centerNodeId).toBe('A');
    });

    it('handles single isolated note (not a cluster)', () => {
        const noteA: Note = { id: 'A', content: '', filepath: '', tags: [], links: [], backlinks: [] };
        graph.addNote(noteA);
        graph.computeBacklinks();

        const clusters = graph.getConnectedComponents();
        // Should be 0 because size <= 1
        expect(clusters).toHaveLength(0);
    });
  });
});
