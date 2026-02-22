import zxcvbn from 'zxcvbn';

export interface EntropyResult {
  score: number; // 0-4
  crackTime: string;
  feedback: {
    warning: string;
    suggestions: string[];
  };
}

export function calculateEntropy(password: string): EntropyResult {
  if (!password) {
    return {
      score: 0,
      crackTime: '0 seconds',
      feedback: { warning: '', suggestions: [] }
    };
  }
  const result = zxcvbn(password);
  return {
    score: result.score,
    crackTime: String(result.crack_times_display.offline_slow_hashing_1e4_per_second),
    feedback: result.feedback,
  };
}
