import * as dotenv from 'dotenv';

export interface EnvVarMatch {
  key: string;
  fullMatch: string; // e.g. "process.env.API_KEY"
  index: number;
  length: number;
}

export interface EnvVarHint {
  key: string;
  value: string | undefined;
  maskedValue: string;
  isMissing: boolean;
  positionIndex: number; // The end of the variable access, where the hint should be placed
}

export class EnvLogic {
  private envVars: Record<string, string>;

  constructor(envContent: string) {
    this.envVars = dotenv.parse(envContent);
  }

  public getEnvVars(): Record<string, string> {
    return this.envVars;
  }

  /**
   * Finds all environment variable references in the code.
   * Supports: process.env.VAR, import.meta.env.VAR
   */
  public findMatches(code: string): EnvVarMatch[] {
    const matches: EnvVarMatch[] = [];
    // Regex explanation:
    // (process\.env|import\.meta\.env) matches the prefix
    // \. matches the dot
    // ([a-zA-Z_][a-zA-Z0-9_]*) matches the variable name (standard JS identifier)
    const regex = /(?:process\.env|import\.meta\.env)\.([a-zA-Z_][a-zA-Z0-9_]*)/g;

    let match;
    while ((match = regex.exec(code)) !== null) {
      matches.push({
        key: match[1],
        fullMatch: match[0],
        index: match.index,
        length: match[0].length,
      });
    }
    return matches;
  }

  public generateHints(code: string): EnvVarHint[] {
    const matches = this.findMatches(code);
    return matches.map((match) => {
      const value = this.envVars[match.key];
      const isMissing = value === undefined;
      const maskedValue = isMissing ? 'MISSING' : this.maskValue(value);

      return {
        key: match.key,
        value,
        maskedValue,
        isMissing,
        positionIndex: match.index + match.length,
      };
    });
  }

  private maskValue(value: string): string {
    if (value.length <= 2) {
      return '*'.repeat(value.length);
    }
    // Show first 2 chars, mask the rest with '...'
    return `${value.substring(0, 2)}...`;
  }
}
