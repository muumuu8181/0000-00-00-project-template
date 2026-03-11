import { describe, it, expect } from 'vitest';
import { generateText } from '../src/lib/generator';
import { CLASSIC_WORDS } from '../src/lib/dictionaries';

describe('Lorem Ipsum Generator', () => {
  it('generates classic words correctly', () => {
    const count = 5;
    const text = generateText('classic', 'word', count);
    const words = text.split(' ');
    expect(words.length).toBe(count);
    // Check if words are from the dictionary
    // Note: Dictionary words are lowercase, output might be joined?
    // Implementation: generateWords returns joined random words.
    // Random words are straight from dictionary.
    words.forEach(word => {
      expect(CLASSIC_WORDS).toContain(word);
    });
  });

  it('generates tech words correctly', () => {
    const count = 5;
    const text = generateText('tech', 'word', count);
    const words = text.split(' ');
    expect(words.length).toBe(count);
    expect(text.length).toBeGreaterThan(0);
  });

  it('generates sentences correctly', () => {
    const count = 3;
    const text = generateText('classic', 'sentence', count);
    // Sentences end with a period.
    const periods = (text.match(/\./g) || []).length;
    expect(periods).toBe(count);
  });

  it('generates paragraphs correctly', () => {
    const count = 2;
    const text = generateText('classic', 'paragraph', count);
    const paragraphs = text.split('\n\n');
    expect(paragraphs.length).toBe(count);
  });

  it('handles custom words', () => {
    const custom = ['foo', 'bar', 'baz'];
    const count = 10;
    const text = generateText('custom', 'word', count, custom);
    const words = text.split(' ');
    expect(words.length).toBe(count);
    words.forEach(word => {
      expect(custom).toContain(word);
    });
  });

  it('returns empty string for empty custom words', () => {
    const text = generateText('custom', 'word', 5, []);
    expect(text).toBe('');
  });

  it('returns empty string for zero count', () => {
    const text = generateText('classic', 'word', 0);
    expect(text).toBe('');
  });

  it('returns empty string for negative count', () => {
    const text = generateText('classic', 'word', -1);
    expect(text).toBe('');
  });
});
