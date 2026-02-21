export interface GroupResult {
  name: string | number;
  content: string;
  start: number;
  end: number;
}

export interface MatchResult {
  content: string;
  start: number;
  end: number;
  groups: GroupResult[];
  index: number;
}

export interface RegexExecutionResult {
  matches: MatchResult[];
  error?: string;
  executionTimeMs: number;
}

export interface RegexOptions {
  flags: string;
  isPCRE: boolean; // For future/strict handling, currently mostly cosmetic or validation
}
