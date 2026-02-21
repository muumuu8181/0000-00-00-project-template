import { describe, it, expect } from 'vitest';
import { SnippetService } from '../src/utils/snippet-service';
import { Snippet } from '../src/types';

describe('Snippet Service', () => {
  const mockSnippets: Snippet[] = [
    { id: '1', title: 'Test Snippet', content: 'Content', tags: ['test'] },
    { id: '2', title: 'Another One', content: 'More content', tags: ['other'] }
  ];

  it('loads snippets correctly', () => {
    const service = new SnippetService(mockSnippets);
    expect(service.getAll()).toHaveLength(2);
  });

  it('searches by title', () => {
    const service = new SnippetService(mockSnippets);
    const results = service.search('Test');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Test Snippet');
  });

  it('searches by tag', () => {
    const service = new SnippetService(mockSnippets);
    const results = service.search('other');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Another One');
  });

  it('returns all snippets on empty search', () => {
    const service = new SnippetService(mockSnippets);
    expect(service.search('')).toHaveLength(2);
  });
});
