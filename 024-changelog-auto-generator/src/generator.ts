import { ParsedCommit, PullRequest } from './types.js';

export class ChangelogGenerator {
  generate(commits: ParsedCommit[], prs: PullRequest[]): string {
    const categories: { [key: string]: ParsedCommit[] } = {
      feat: [],
      fix: [],
      chore: [],
      docs: [],
      style: [],
      refactor: [],
      perf: [],
      test: [],
      other: [],
    };

    commits.forEach((commit) => {
      const type = commit.type ? commit.type.toLowerCase() : 'other';
      if (categories[type]) {
        categories[type].push(commit);
      } else {
        categories['other'].push(commit);
      }
    });

    let markdown = '# Changelog\n\n';

    const sections = [
      { key: 'feat', title: 'Features' },
      { key: 'fix', title: 'Bug Fixes' },
      { key: 'perf', title: 'Performance Improvements' },
      { key: 'refactor', title: 'Code Refactoring' },
      { key: 'style', title: 'Styles' },
      { key: 'docs', title: 'Documentation' },
      { key: 'test', title: 'Tests' },
      { key: 'chore', title: 'Chores' },
      { key: 'other', title: 'Other Changes' },
    ];

    sections.forEach(({ key, title }) => {
      if (categories[key] && categories[key].length > 0) {
        markdown += `## ${title}\n\n`;
        categories[key].forEach((c) => {
          const scope = c.scope ? `**${c.scope}:** ` : '';
          const subject = c.subject || c.message;
          const link = `([${c.sha.substring(0, 7)}](${c.html_url}))`;
          markdown += `- ${scope}${subject} ${link} (@${c.author})\n`;
        });
        markdown += '\n';
      }
    });

    if (prs.length > 0) {
      markdown += '## Merged Pull Requests\n\n';
      prs.forEach((pr) => {
        markdown += `- #${pr.number} ${pr.title} ([view](${pr.html_url})) by @${pr.author}\n`;
      });
      markdown += '\n';
    }

    return markdown;
  }
}
