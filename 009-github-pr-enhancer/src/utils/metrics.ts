/**
 * Calculate file complexity (mock implementation)
 * @param content File content
 * @returns complexity score
 */
export const calculateComplexity = (content: string): number => {
  if (!content) return 0;
  // Simple heuristic: count branches/loops
  const complexity = (content.match(/(if|for|while|switch|catch)/g) || []).length;
  return complexity;
};

/**
 * Calculate basic file metrics
 * @param content File content
 */
export const calculateFileMetrics = (content: string) => {
  const lines = content.split('\n').length;
  const complexity = calculateComplexity(content);
  return { lines, complexity };
};
