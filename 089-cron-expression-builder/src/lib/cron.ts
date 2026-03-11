import cronstrue from "cronstrue";
import parser from "cron-parser";

export interface CronParseResult {
  isValid: boolean;
  description?: string;
  nextRuns?: Date[];
  error?: string;
}

export function parseCronExpression(
  expression: string,
  nextRunCount: number = 5,
): CronParseResult {
  if (!expression || expression.trim() === "") {
    return { isValid: false, error: "Empty expression" };
  }

  try {
    // Validate first by trying to parse. This throws if invalid.
    const interval = parser.parseExpression(expression);

    // Get description
    let description = "";
    try {
      description = cronstrue.toString(expression, {
        verbose: true,
        use24HourTimeFormat: true,
      });
    } catch (e) {
      // Sometimes cron-parser accepts things cronstrue doesn't, or vice-versa.
      // We'll trust cron-parser for validity, but handle description failure gracefully.
      description = "Valid cron, but description unavailable.";
    }

    // Get next runs
    const nextRuns: Date[] = [];
    try {
      for (let i = 0; i < nextRunCount; i++) {
        nextRuns.push(interval.next().toDate());
      }
    } catch (e) {
      // Should not happen if parseExpression succeeded, but safety first.
      return { isValid: false, error: "Error calculating next runs" };
    }

    return {
      isValid: true,
      description,
      nextRuns,
    };
  } catch (err: unknown) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : "Invalid cron expression",
    };
  }
}
