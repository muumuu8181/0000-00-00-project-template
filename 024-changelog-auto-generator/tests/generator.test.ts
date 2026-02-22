import { ChangelogGenerator } from '../src/generator.js';
import { ParsedCommit, PullRequest } from '../src/types.js';

describe('ChangelogGenerator', () => {
  let generator: ChangelogGenerator;

  beforeEach(() => {
    generator = new ChangelogGenerator();
  });

  it('should generate changelog with features and fixes', () => {
    const commits: ParsedCommit[] = [
      {
        sha: '1234567',
        message: 'feat(core): add login',
        author: 'jdoe',
        date: '2023-01-01',
        html_url: 'http://github.com/owner/repo/commit/1234567',
        type: 'feat',
        scope: 'core',
        subject: 'add login',
        references: [],
      },
      {
        sha: '890abcd',
        message: 'fix: login bug',
        author: 'jdoe',
        date: '2023-01-02',
        html_url: 'http://github.com/owner/repo/commit/890abcd',
        type: 'fix',
        scope: null,
        subject: 'login bug',
        references: [],
      },
    ];

    const prs: PullRequest[] = [];

    const result = generator.generate(commits, prs);

    expect(result).toContain('## Features');
    expect(result).toContain('- **core:** add login ([1234567](http://github.com/owner/repo/commit/1234567))');
    expect(result).toContain('## Bug Fixes');
    expect(result).toContain('- login bug ([890abcd](http://github.com/owner/repo/commit/890abcd))');
  });

  it('should handle empty commits and PRs', () => {
    const result = generator.generate([], []);
    expect(result).toBe('# Changelog\n\n');
  });

  it('should include pull requests', () => {
    const commits: ParsedCommit[] = [];
    const prs: PullRequest[] = [
      {
        number: 42,
        title: 'Add feature',
        html_url: 'http://github.com/owner/repo/pull/42',
        author: 'jdoe',
        merged_at: '2023-01-03',
        labels: ['enhancement'],
      },
    ];

    const result = generator.generate(commits, prs);
    expect(result).toContain('## Merged Pull Requests');
    expect(result).toContain('- #42 Add feature ([view](http://github.com/owner/repo/pull/42)) by @jdoe');
  });

  it('should handle unknown types', () => {
    const commits: ParsedCommit[] = [
      {
        sha: '1111111',
        message: 'random: stuff',
        author: 'jdoe',
        date: '2023-01-01',
        html_url: 'http://github.com/owner/repo/commit/1111111',
        type: 'random',
        scope: null,
        subject: 'stuff',
        references: [],
      },
    ];
    const result = generator.generate(commits, []);
    expect(result).toContain('## Other Changes');
    expect(result).toContain('- stuff');
  });
});
