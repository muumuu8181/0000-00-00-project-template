export type ReadingStatus = 'not-started' | 'reading' | 'completed';

export interface ReadingProgressData {
  totalPages: number;
  currentPage: number;
  percentage: number;
  status: ReadingStatus;
}

export class ReadingProgress {
  /**
   * Calculates reading progress from frontmatter data.
   * @param frontmatter - The frontmatter object (key-value pairs).
   * @returns ReadingProgressData or null if essential data is missing or invalid.
   */
  public static calculate(
    frontmatter: Record<string, unknown>,
  ): ReadingProgressData | null {
    const totalPages = this.parseNumber(frontmatter['total_pages']);
    const currentPage = this.parseNumber(frontmatter['current_page']);

    if (totalPages === null || totalPages <= 0) {
      return null;
    }

    const current = currentPage === null ? 0 : Math.max(0, currentPage);
    const validCurrent = Math.min(current, totalPages);

    const percentage = Math.round((validCurrent / totalPages) * 100);

    let status: ReadingStatus = 'reading';

    // Explicit status overrides implicit
    if (typeof frontmatter['status'] === 'string') {
        const s = frontmatter['status'].toLowerCase();
        if (s === 'completed' || s === 'done' || s === 'finished') status = 'completed';
        else if (s === 'not-started' || s === 'todo') status = 'not-started';
        else if (s === 'reading' || s === 'in-progress') status = 'reading';
    } else {
        // Implicit status
        if (percentage === 100) {
            status = 'completed';
        } else if (percentage === 0) {
            status = 'not-started';
        }
    }

    return {
      totalPages,
      currentPage: validCurrent,
      percentage,
      status,
    };
  }

  private static parseNumber(value: unknown): number | null {
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'string') {
      const parsed = parseInt(value, 10);
      return isNaN(parsed) ? null : parsed;
    }
    return null;
  }
}
