import { CoverageSummary } from './parser';

/**
 * Result of the coverage check.
 */
export interface CoverageResult {
  /** Current line coverage percentage */
  current: number;
  /** Configured threshold percentage */
  threshold: number;
  /** Whether the check passed (current >= threshold) */
  isSuccess: boolean;
  /** Difference from previous coverage (if provided) */
  delta?: number;
}

/**
 * Checks if the coverage meets the threshold and calculates the delta.
 *
 * @param summary - The aggregated coverage summary.
 * @param threshold - The minimum required coverage percentage.
 * @param previousCoverage - The previous coverage percentage (optional).
 * @returns The result of the coverage check.
 */
export function checkCoverage(
  summary: CoverageSummary,
  threshold: number,
  previousCoverage?: number
): CoverageResult {
  const current = summary.lines.pct;
  const isSuccess = current >= threshold;

  let delta: number | undefined;
  if (previousCoverage !== undefined) {
    // Calculate delta and round to 2 decimal places
    delta = parseFloat((current - previousCoverage).toFixed(2));
  }

  return {
    current,
    threshold,
    isSuccess,
    delta,
  };
}
