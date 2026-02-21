import { describe, it, expect } from 'vitest';
import { Similarity } from '../../src/logic/Similarity';

describe('Similarity', () => {
  it('should calculate cosine similarity correctly', () => {
    const vecA = new Map([['a', 1], ['b', 1]]);
    const vecB = new Map([['a', 1], ['b', 1]]);

    // Identical vectors = 1
    expect(Similarity.cosine(vecA, vecB)).toBeCloseTo(1);
  });

  it('should be 0 for orthogonal vectors', () => {
    const vecA = new Map([['a', 1]]);
    const vecB = new Map([['b', 1]]);

    expect(Similarity.cosine(vecA, vecB)).toBeCloseTo(0);
  });

  it('should be less than 1 for partial overlap', () => {
    const vecA = new Map([['a', 1], ['b', 1]]);
    const vecB = new Map([['a', 1]]);

    // vecA norm = sqrt(1^2 + 1^2) = sqrt(2)
    // vecB norm = sqrt(1^2) = 1
    // dot = 1*1 = 1
    // cosine = 1 / (sqrt(2) * 1) = 0.707...
    expect(Similarity.cosine(vecA, vecB)).toBeCloseTo(0.7071);
  });
});
