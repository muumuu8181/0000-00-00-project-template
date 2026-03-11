import { Edge } from './types';

export class Graph<T> {
  private adjacencyList: Map<T, Edge<T>[]>;
  public readonly isDirected: boolean;

  constructor(isDirected: boolean = true) {
    this.adjacencyList = new Map();
    this.isDirected = isDirected;
  }

  addNode(node: T): void {
    if (!this.adjacencyList.has(node)) {
      this.adjacencyList.set(node, []);
    }
  }

  addEdge(source: T, destination: T, weight: number = 1): void {
    if (!this.adjacencyList.has(source)) {
      this.addNode(source);
    }
    if (!this.adjacencyList.has(destination)) {
      this.addNode(destination);
    }

    this.adjacencyList.get(source)!.push({ node: destination, weight });

    if (!this.isDirected) {
      this.adjacencyList.get(destination)!.push({ node: source, weight });
    }
  }

  getNodes(): T[] {
    return Array.from(this.adjacencyList.keys());
  }

  getNeighbors(node: T): Edge<T>[] {
    return this.adjacencyList.get(node) || [];
  }

  hasNode(node: T): boolean {
    return this.adjacencyList.has(node);
  }
}
