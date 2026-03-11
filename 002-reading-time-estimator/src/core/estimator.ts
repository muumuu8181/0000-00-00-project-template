import { ReadingTimeResult } from './types';

/**
 * Analyzes the complexity of the text based on average word length.
 * @param text The input text.
 * @returns A complexity score (1.0 is standard, >1.0 is harder).
 */
export function analyzeComplexity(text: string): number {
  const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
  if (words.length === 0) return 1;

  const totalLength = words.reduce((acc, w) => acc + w.length, 0);
  const avg = totalLength / words.length;

  // Baseline: 5 chars per word is standard complexity (1.0).
  // Each character deviation adds/subtracts 0.1 to the score.
  const score = 1 + (avg - 5) * 0.1;

  // Clamp the score between 0.5 (very easy) and 2.0 (very hard).
  return Math.max(0.5, Math.min(2.0, score));
}

/**
 * Calculates the estimated reading time.
 * @param text The input text.
 * @param wpm Standard Words Per Minute (default 200).
 * @param adjustForComplexity Whether to adjust WPM based on text complexity.
 * @returns ReadingTimeResult with minutes, word count, and complexity.
 */
export function calculateReadingTime(
  text: string,
  wpm: number = 200,
  adjustForComplexity: boolean = true
): ReadingTimeResult {
  const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
  const wordCount = words.length;

  if (wordCount === 0) {
    return { minutes: 0, wordCount: 0, complexityScore: 1 };
  }

  let complexityScore = 1;
  if (adjustForComplexity) {
    complexityScore = analyzeComplexity(text);
  }

  // Effective WPM is reduced by higher complexity.
  // Example: Score 1.2 (harder) -> WPM = 200 / 1.2 = 166.
  const effectiveWpm = wpm / complexityScore;
  const minutes = Math.ceil(wordCount / effectiveWpm);

  return {
    minutes: Math.max(1, minutes),
    wordCount,
    complexityScore,
  };
}

/**
 * Updates the WPM based on a new reading session.
 * uses a weighted average to smooth out changes.
 * @param currentWpm The current stored WPM.
 * @param sessionWpm The WPM calculated from the current session.
 * @returns The new WPM.
 */
export function updateWpm(currentWpm: number, sessionWpm: number): number {
  // Filter out unrealistic values (skimming or idling)
  if (sessionWpm < 50 || sessionWpm > 1500) {
    return currentWpm;
  }

  // 90% weight to history, 10% to new session for stability
  return Math.round(currentWpm * 0.9 + sessionWpm * 0.1);
}
