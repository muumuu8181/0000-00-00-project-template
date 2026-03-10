import { Note, Cluster } from "../types";

export class GraphEngine {
  private notes: Map<string, Note> = new Map();

  /**
   * Add a note to the graph.
   * @param note The note to add.
   */
  addNote(note: Note): void {
    this.notes.set(note.id, note);
  }

  /**
   * Get a note by ID.
   * @param id The note ID.
   */
  getNote(id: string): Note | undefined {
    return this.notes.get(id);
  }

  /**
   * Get all notes in the graph.
   */
  getAllNotes(): Note[] {
    return Array.from(this.notes.values());
  }

  /**
   * Compute backlinks for all notes in the graph.
   * This should be called after all notes are added.
   */
  computeBacklinks(): void {
    // Reset backlinks first
    for (const note of this.notes.values()) {
      note.backlinks = [];
    }

    // Iterate all notes and their outgoing links
    for (const source of this.notes.values()) {
      for (const targetId of source.links) {
        const target = this.notes.get(targetId);
        // We only track backlinks if the target exists in our graph
        if (target) {
          // Avoid duplicates
          if (!target.backlinks.includes(source.id)) {
            target.backlinks.push(source.id);
          }
        }
      }
    }
  }

  /**
   * identifying connected components in the graph (treating edges as undirected).
   * Useful for finding isolated groups of notes.
   */
  getConnectedComponents(): Cluster[] {
    const visited = new Set<string>();
    const clusters: Cluster[] = [];

    for (const noteId of this.notes.keys()) {
      if (!visited.has(noteId)) {
        const component = this.bfs(noteId, visited);

        // We define a useful cluster as having at least 2 connected notes,
        // or 1 note if we want to track everything.
        // For MOC purposes, isolated notes are usually not "clusters".
        if (component.length > 1) {
          // Find potential center (highest degree)
          const center = this.findCenterNode(component);

          clusters.push({
            id: `cluster-${clusters.length + 1}`,
            nodes: component,
            centerNodeId: center,
            type: "component",
          });
        }
      }
    }
    return clusters;
  }

  /**
   * Simple BFS to find all reachable nodes from startId (undirected).
   */
  private bfs(startId: string, visited: Set<string>): string[] {
    const queue = [startId];
    visited.add(startId);
    const component: string[] = [];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      component.push(currentId);

      const note = this.notes.get(currentId);
      if (!note) continue;

      // Check outgoing links
      for (const link of note.links) {
        if (this.notes.has(link) && !visited.has(link)) {
          visited.add(link);
          queue.push(link);
        }
      }

      // Check incoming links (backlinks)
      for (const backlink of note.backlinks) {
        if (this.notes.has(backlink) && !visited.has(backlink)) {
          visited.add(backlink);
          queue.push(backlink);
        }
      }
    }

    return component;
  }

  /**
   * Find the node with the highest degree (links + backlinks) in a list of node IDs.
   */
  private findCenterNode(nodeIds: string[]): string {
    let maxDegree = -1;
    let center = nodeIds[0];

    for (const id of nodeIds) {
      const note = this.notes.get(id);
      if (note) {
        const degree = note.links.length + note.backlinks.length;
        if (degree > maxDegree) {
          maxDegree = degree;
          center = id;
        }
      }
    }
    return center;
  }
}
