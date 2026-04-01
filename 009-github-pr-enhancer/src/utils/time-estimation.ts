/**
 * Estimate review time in minutes based on lines of code and complexity
 * @param lines Number of lines
 * @param complexity Complexity score
 * @returns Estimated minutes
 */
export const estimateReviewTime = (lines: number, complexity: number): number => {
  // Base: 1 minute per 20 lines
  let minutes = lines / 20;
  // Adjust for complexity: +5% per complexity point
  const complexityFactor = 1 + Math.min(complexity * 0.05, 1);
  minutes *= complexityFactor;

  return Math.ceil(minutes);
};
