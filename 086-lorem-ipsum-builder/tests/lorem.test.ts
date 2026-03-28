import { describe, it, expect } from 'vitest';
import { generateLoremIpsum } from '../src/utils/lorem';

describe('generateLoremIpsum', () => {
  it('should generate requested number of words', () => {
    const text = generateLoremIpsum({ style: 'classic', unit: 'words', count: 5 });
    const words = text.split(' ');
    expect(words.length).toBe(5);
  });

  it('should generate requested number of sentences', () => {
    const text = generateLoremIpsum({ style: 'classic', unit: 'sentences', count: 3 });
    const matches = text.match(/\./g);
    expect(matches?.length).toBe(3);
  });

  it('should generate requested number of paragraphs', () => {
    const text = generateLoremIpsum({ style: 'classic', unit: 'paragraphs', count: 2 });
    const paragraphs = text.split('\n\n');
    expect(paragraphs.length).toBe(2);
  });

  it('should use tech jargon when style is tech', () => {
    const text = generateLoremIpsum({ style: 'tech', unit: 'words', count: 20 });
    // Tech words list doesn't contain standard lorem ipsum words like "consectetur"
    expect(text).not.toContain("consectetur");
  });

  it('should use custom words when style is custom', () => {
    const customWords = ['foo', 'bar', 'baz'];
    const text = generateLoremIpsum({ style: 'custom', unit: 'words', count: 10, customWords });
    const words = text.split(' ');
    words.forEach(word => {
      expect(customWords).toContain(word);
    });
  });

  it('should handle zero or negative count', () => {
    expect(generateLoremIpsum({ style: 'classic', unit: 'words', count: 0 })).toBe("");
    expect(generateLoremIpsum({ style: 'classic', unit: 'words', count: -1 })).toBe("");
  });
});
