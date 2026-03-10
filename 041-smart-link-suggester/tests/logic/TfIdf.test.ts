import { describe, it, expect, beforeEach } from 'vitest';
import { TfIdf } from '../../src/logic/TfIdf';
import { SimpleTokenizer } from '../../src/logic/Tokenizer';

describe('TfIdf', () => {
  let tfidf: TfIdf;

  beforeEach(() => {
    tfidf = new TfIdf(new SimpleTokenizer());
  });

  it('should calculate TF correctly', () => {
    tfidf.addDocument('doc1', 'apple banana');
    const vector = tfidf.getDocumentVector('doc1');
    expect(vector).not.toBeNull();
    // 2 unique terms. TF = 1/2 = 0.5 for each.
    // IDF = log(2/(1+1)) + 1 = log(1) + 1 = 1 (if totalDocs=1)

    // totalDocs = 1. df(apple) = 1.
    // idf = log((1+1)/(1+1)) + 1 = log(1)+1 = 1.
    // TF-IDF = 0.5 * 1 = 0.5
    expect(vector?.get('apple')).toBeCloseTo(0.5);
    expect(vector?.get('banana')).toBeCloseTo(0.5);
  });

  it('should calculate IDF correctly with multiple documents', () => {
    tfidf.addDocument('doc1', 'apple');
    tfidf.addDocument('doc2', 'apple banana');

    // totalDocs = 2.
    // apple: df = 2. idf = log(3/3) + 1 = 1.
    // banana: df = 1. idf = log(3/2) + 1 = 1.405...

    const vector1 = tfidf.getDocumentVector('doc1');
    const vector2 = tfidf.getDocumentVector('doc2');

    // doc1: TF(apple) = 1/1 = 1. TF-IDF = 1 * 1 = 1.
    expect(vector1?.get('apple')).toBeCloseTo(1);

    // doc2: TF(apple) = 1/2 = 0.5. TF-IDF = 0.5 * 1 = 0.5.
    // doc2: TF(banana) = 1/2 = 0.5. TF-IDF = 0.5 * 1.405 = 0.7025...
    expect(vector2?.get('apple')).toBeCloseTo(0.5);
    expect(vector2?.get('banana')).toBeGreaterThan(0.5); // Should be higher due to IDF
  });

  it('should update IDF when removing documents', () => {
    tfidf.addDocument('doc1', 'apple');
    tfidf.addDocument('doc2', 'apple');
    tfidf.removeDocument('doc2');

    // totalDocs = 1. df(apple) = 1.
    // idf = 1.
    const vector = tfidf.getDocumentVector('doc1');
    expect(vector?.get('apple')).toBeCloseTo(1);
  });

  it('should handle updates to existing documents', () => {
    tfidf.addDocument('doc1', 'apple');
    tfidf.addDocument('doc1', 'banana'); // Overwrite

    // totalDocs = 1. df(apple) = 0. df(banana) = 1.
    const vector = tfidf.getDocumentVector('doc1');
    expect(vector?.has('apple')).toBe(false);
    expect(vector?.has('banana')).toBe(true);
  });
});
