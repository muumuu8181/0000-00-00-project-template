import { Commit, ChangelogData } from './types';

export function categorizeCommits(commits: Commit[]): ChangelogData {
  const sections: ChangelogData = {
    Added: [],
    Changed: [],
    Deprecated: [],
    Removed: [],
    Fixed: [],
    Security: [],
    Other: []
  };

  commits.forEach(commit => {
    const type = commit.type ? commit.type.toLowerCase() : 'other';
    // Format: **scope:** subject
    const scopePart = commit.scope ? `**${commit.scope}:** ` : '';
    const subjectPart = commit.subject || commit.header || '';
    const message = `${scopePart}${subjectPart}`;

    if (!message.trim()) return;

    switch (type) {
      case 'feat':
        sections.Added.push(message);
        break;
      case 'fix':
        sections.Fixed.push(message);
        break;
      case 'chore':
      case 'refactor':
      case 'perf':
      case 'style':
      case 'test':
      case 'build':
      case 'ci':
      case 'docs':
        sections.Changed.push(message);
        break;
      case 'revert':
        sections.Removed.push(message);
        break;
      default:
        // Try to guess if header contains type
        if (commit.header && !commit.type) {
             // Regex fallback if parser failed or type not detected?
             // But parseCommits usually detects type if format is correct.
             sections.Other.push(commit.header);
        } else {
             sections.Other.push(message);
        }
    }
  });

  // Remove empty sections
  Object.keys(sections).forEach(key => {
    if (sections[key].length === 0) {
      delete sections[key];
    }
  });

  return sections;
}
