import { CommitParser } from '../src/parser.js';
import { Commit } from '../src/types.js';

describe('CommitParser', () => {
  it('should parse valid conventional commits', async () => {
    const parser = new CommitParser();
    const commits: Commit[] = [
      {
        sha: '123',
        message: 'feat(scope): subject',
        author: 'me',
        date: '2023',
        html_url: 'url',
      },
    ];
    const result = await parser.parse(commits);
    expect(result[0].type).toBe('feat');
    expect(result[0].scope).toBe('scope');
    expect(result[0].subject).toBe('subject');
  });

  it('should handle non-conventional commits', async () => {
    const parser = new CommitParser();
    const commits: Commit[] = [
      {
        sha: '123',
        message: 'random message',
        author: 'me',
        date: '2023',
        html_url: 'url',
      },
    ];
    const result = await parser.parse(commits);
    expect(result[0].type).toBe('other'); // My code defaults to 'other'
  });
});
