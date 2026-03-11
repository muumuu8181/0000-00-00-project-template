/**
 * Calculates the Shannon entropy of a given string.
 *
 * Shannon entropy is a measure of the randomness or unpredictability of data.
 * High entropy strings are often good candidates for secrets or encrypted data.
 *
 * Formula: H(X) = -sum(P(x) * log2(P(x)))
 * where P(x) is the probability of character x appearing in the string.
 *
 * @param str - The input string to analyze.
 * @returns The Shannon entropy value.
 */
export function calculateShannonEntropy(str: string): number {
  if (!str) {
    return 0;
  }

  const frequency: Record<string, number> = {};
  for (const char of str) {
    frequency[char] = (frequency[char] || 0) + 1;
  }

  let entropy = 0;
  const len = str.length;

  for (const char in frequency) {
    const p = frequency[char] / len;
    entropy -= p * Math.log2(p);
  }

  return entropy;
}
