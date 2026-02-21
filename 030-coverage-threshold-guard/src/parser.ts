import lcovParse, { LcovFile } from 'lcov-parse';

/**
 * Interface representing the aggregated coverage data.
 */
export interface CoverageSummary {
  lines: {
    total: number;
    hit: number;
    pct: number;
  };
  functions: {
    total: number;
    hit: number;
    pct: number;
  };
  branches: {
    total: number;
    hit: number;
    pct: number;
  };
}

/**
 * Parses an LCOV file and calculates the total coverage summary.
 *
 * @param filePath - The path to the LCOV file.
 * @returns A promise that resolves to the aggregated coverage summary.
 * @throws Error if the file cannot be parsed or read.
 */
export function parseLcov(filePath: string): Promise<CoverageSummary> {
  return new Promise((resolve, reject) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    lcovParse(filePath, (err: any, data: LcovFile[] | undefined) => {
      if (err) {
        return reject(
          new Error(
            `Failed to parse LCOV file: ${typeof err === 'string' ? err : err.message || 'Unknown error'}`
          )
        );
      }

      if (!data || data.length === 0) {
        return reject(new Error('LCOV file is empty or invalid'));
      }

      const summary: CoverageSummary = {
        lines: { total: 0, hit: 0, pct: 0 },
        functions: { total: 0, hit: 0, pct: 0 },
        branches: { total: 0, hit: 0, pct: 0 },
      };

      for (const file of data) {
        summary.lines.total += file.lines.found;
        summary.lines.hit += file.lines.hit;

        summary.functions.total += file.functions.found;
        summary.functions.hit += file.functions.hit;

        summary.branches.total += file.branches.found;
        summary.branches.hit += file.branches.hit;
      }

      // Calculate percentages
      summary.lines.pct = calculatePercentage(
        summary.lines.hit,
        summary.lines.total
      );
      summary.functions.pct = calculatePercentage(
        summary.functions.hit,
        summary.functions.total
      );
      summary.branches.pct = calculatePercentage(
        summary.branches.hit,
        summary.branches.total
      );

      resolve(summary);
    });
  });
}

/**
 * Helper to calculate percentage safely.
 *
 * @param hit - Number of hits.
 * @param total - Total number of items.
 * @returns The percentage rounded to 2 decimal places.
 */
function calculatePercentage(hit: number, total: number): number {
  if (total === 0) return 100; // Assume 100% coverage if there are no lines/functions/branches
  return parseFloat(((hit / total) * 100).toFixed(2));
}
