import { describe, it, expect } from 'vitest';
import { PriorityQueue } from '../src/utils/PriorityQueue';

describe('PriorityQueue', () => {
  it('should be empty initially', () => {
    const pq = new PriorityQueue<string>();
    expect(pq.isEmpty()).toBe(true);
  });

  it('should enqueue and dequeue based on priority', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('A', 2);
    pq.enqueue('B', 1);
    pq.enqueue('C', 3);

    expect(pq.dequeue()).toEqual({ node: 'B', priority: 1 });
    expect(pq.dequeue()).toEqual({ node: 'A', priority: 2 });
    expect(pq.dequeue()).toEqual({ node: 'C', priority: 3 });
    expect(pq.isEmpty()).toBe(true);
  });

  it('should return undefined when dequeuing empty', () => {
    const pq = new PriorityQueue<string>();
    expect(pq.dequeue()).toBeUndefined();
  });

  it('should handle multiple elements with same priority', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('A', 1);
    pq.enqueue('B', 1);

    const first = pq.dequeue();
    const second = pq.dequeue();

    expect(first?.priority).toBe(1);
    expect(second?.priority).toBe(1);
    // Order is not guaranteed for equal priority in heap generally, but usually FIFO or arbitrary.
    // We just check priority match.
  });
});
