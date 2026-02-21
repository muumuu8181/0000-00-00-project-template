import { describe, it, expect } from 'vitest';
import { SimpleTokenizer } from '../../src/logic/Tokenizer';

describe('SimpleTokenizer', () => {
  const tokenizer = new SimpleTokenizer();

  it('should tokenize simple text', () => {
    const text = 'Hello world';
    const tokens = tokenizer.tokenize(text);
    expect(tokens).toEqual(['hello', 'world']);
  });

  it('should handle punctuation', () => {
    const text = 'Hello, world!';
    const tokens = tokenizer.tokenize(text);
    expect(tokens).toEqual(['hello', 'world']);
  });

  it('should filter short words', () => {
    const text = 'a an the quick brown fox';
    const tokens = tokenizer.tokenize(text);
    // 'a', 'an' are <= 2 chars. 'the' is 3 chars.
    expect(tokens).toEqual(['the', 'quick', 'brown', 'fox']);
  });

  it('should handle empty input', () => {
    expect(tokenizer.tokenize('')).toEqual([]);
  });

  it('should handle multiple spaces', () => {
    const text = 'hello   world';
    expect(tokenizer.tokenize(text)).toEqual(['hello', 'world']);
  });
});
