export class Graph {
  private adjList: Map<string, Set<string>>; // node -> set of neighbors (outgoing links)
  private reverseAdjList: Map<string, Set<string>>; // node -> set of incoming links

  constructor() {
    this.adjList = new Map();
    this.reverseAdjList = new Map();
  }

  public addLink(source: string, target: string): void {
    if (!this.adjList.has(source)) {
      this.adjList.set(source, new Set());
    }
    this.adjList.get(source)!.add(target);

    if (!this.reverseAdjList.has(target)) {
      this.reverseAdjList.set(target, new Set());
    }
    this.reverseAdjList.get(target)!.add(source);
  }

  public removeLink(source: string, target: string): void {
    if (this.adjList.has(source)) {
      this.adjList.get(source)!.delete(target);
    }
    if (this.reverseAdjList.has(target)) {
      this.reverseAdjList.get(target)!.delete(source);
    }
  }

  public getNeighbors(node: string): string[] {
    const neighbors = new Set<string>();
    if (this.adjList.has(node)) {
      for (const n of this.adjList.get(node)!) {
        neighbors.add(n);
      }
    }
    if (this.reverseAdjList.has(node)) {
      for (const n of this.reverseAdjList.get(node)!) {
        neighbors.add(n);
      }
    }
    return Array.from(neighbors);
  }

  public getDistance(start: string, end: string): number {
    if (start === end) return 0;

    // Simple BFS for shortest path
    const queue: [string, number][] = [[start, 0]];
    const visited = new Set<string>();
    visited.add(start);

    while (queue.length > 0) {
      const [current, distance] = queue.shift()!;
      if (current === end) return distance;

      // Check outgoing
      if (this.adjList.has(current)) {
        for (const neighbor of this.adjList.get(current)!) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push([neighbor, distance + 1]);
          }
        }
      }

      // Check incoming (undirected graph logic for semantic relatedness?)
      // Usually "proximity" implies undirected distance in semantic networks.
      if (this.reverseAdjList.has(current)) {
        for (const neighbor of this.reverseAdjList.get(current)!) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push([neighbor, distance + 1]);
          }
        }
      }
    }

    return -1; // Not reachable
  }
}
