import { parseCommits } from 'conventional-commits-parser';
import { Commit, ParsedCommit } from './types.js';

export class CommitParser {
  async parse(commits: Commit[]): Promise<ParsedCommit[]> {
    const parse = parseCommits();
    const messages = commits.map((c) => c.message);
    const results: ParsedCommit[] = [];
    let index = 0;

    for await (const parsed of parse(messages)) {
      const original = commits[index];
      if (original) {
        results.push({
          ...original,
          type: parsed.type || 'other',
          scope: parsed.scope || null,
          subject: parsed.subject || original.message,
          references: parsed.references || [],
        });
      }
      index++;
    }

    return results;
  }
}
