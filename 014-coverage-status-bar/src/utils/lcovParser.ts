/**
 * Interface representing the parsed coverage data.
 */
export interface CoverageData {
  /** Overall coverage percentage (0-100). */
  total: number;
  /** Coverage percentage per file path. */
  files: Record<string, number>;
}

/**
 * Parses LCOV content string and returns coverage statistics.
 *
 * @param content - The LCOV file content.
 * @returns The parsed coverage data.
 * @throws Error if content is invalid or empty.
 */
export function parseLcov(content: string): CoverageData {
  if (!content || content.trim() === '') {
    throw new Error('Coverage content is empty');
  }

  const lines = content.split('\n');
  const files: Record<string, number> = {};
  let totalHits = 0;
  let totalFound = 0;

  let currentFile: string | null = null;
  let currentHits = 0;
  let currentFound = 0;
  let inRecord = false;

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine === '') {
      continue;
    }

    if (trimmedLine.startsWith('SF:')) {
      // Start of a new file record
      currentFile = trimmedLine.substring(3).trim();
      currentHits = 0;
      currentFound = 0;
      inRecord = true;
    } else if (trimmedLine.startsWith('LH:')) {
      // Lines Hit
      if (inRecord) {
        currentHits = parseInt(trimmedLine.substring(3), 10);
      }
    } else if (trimmedLine.startsWith('LF:')) {
      // Lines Found
      if (inRecord) {
        currentFound = parseInt(trimmedLine.substring(3), 10);
      }
    } else if (trimmedLine === 'end_of_record') {
      // End of current file record
      if (currentFile && inRecord) {
        // Handle division by zero if file has no lines
        const fileCoverage = currentFound > 0 ? (currentHits / currentFound) * 100 : 100;
        files[currentFile] = parseFloat(fileCoverage.toFixed(2));

        totalHits += currentHits;
        totalFound += currentFound;
      }
      inRecord = false;
      currentFile = null;
    }
  }

  // If no records were processed, it might be an invalid file format or empty effective content
  if (Object.keys(files).length === 0) {
      throw new Error('Invalid LCOV format: No records found');
  }

  const totalCoverage = totalFound > 0 ? (totalHits / totalFound) * 100 : 0;

  return {
    total: parseFloat(totalCoverage.toFixed(2)),
    files,
  };
}
