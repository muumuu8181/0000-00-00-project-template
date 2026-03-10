import { RegexExecutionResult, MatchResult, GroupResult, RegexOptions } from './types';

export class RegexEngine {
  public static execute(
    pattern: string,
    text: string,
    options: RegexOptions
  ): RegexExecutionResult {
    const startTime = Date.now();

    const matches: MatchResult[] = [];
    let error: string | undefined;

    if (!pattern) {
      return { matches: [], executionTimeMs: 0 };
    }

    try {
      const regex = new RegExp(pattern, options.flags);

      let match: RegExpExecArray | null;
      let iterations = 0;
      const MAX_ITERATIONS = 10000;

      // Handle Global / Sticky
      if (regex.flags.includes('g') || regex.flags.includes('y')) {
        regex.lastIndex = 0;

        while ((match = regex.exec(text)) !== null) {
          if (iterations++ > MAX_ITERATIONS) {
            error = 'Execution limit reached.';
            break;
          }

          matches.push(this.processMatch(match, regex.flags.includes('d')));

          if (match.index === regex.lastIndex) {
            regex.lastIndex++;
          }
        }
      } else {
        // Single match
        match = regex.exec(text);
        if (match) {
          matches.push(this.processMatch(match, regex.flags.includes('d')));
        }
      }

    } catch (e: any) {
      error = e.message || 'Invalid Regular Expression';
    }

    const endTime = Date.now();

    return {
      matches,
      error,
      executionTimeMs: endTime - startTime
    };
  }

  private static processMatch(match: RegExpExecArray, hasIndices: boolean): MatchResult {
    const groups: GroupResult[] = [];
    const indices = (match as any).indices;

    // Process capturing groups (numbered)
    for (let i = 1; i < match.length; i++) {
        const content = match[i];
        if (content !== undefined) {
             let start = -1;
             let end = -1;

             if (hasIndices && indices && indices[i]) {
                 start = indices[i][0];
                 end = indices[i][1];
             }

             groups.push({
                 name: i,
                 content,
                 start,
                 end
             });
        }
    }

    // Process named groups
    if (match.groups) {
        for (const [name, content] of Object.entries(match.groups)) {
            if (content !== undefined) {
                let start = -1;
                let end = -1;

                if (hasIndices && indices && indices.groups && indices.groups[name]) {
                    start = indices.groups[name][0];
                    end = indices.groups[name][1];
                }

                groups.push({
                    name,
                    content,
                    start,
                    end
                });
            }
        }
    }

    return {
      content: match[0],
      start: match.index,
      end: match.index + match[0].length,
      groups: groups,
      index: match.index
    };
  }
}
