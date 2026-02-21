import cronstrue from "cronstrue";
import parser from "cron-parser";

export type ValidationResult = {
  isValid: boolean;
  message?: string;
};

export function validateCron(expression: string): ValidationResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { isValid: false, message: "Empty expression" };
  }

  // Check for special strings first
  if (trimmed.startsWith("@")) {
    // let cron-parser handle it
  } else {
    const parts = trimmed.split(/\s+/);
    if (parts.length < 5) {
      return {
        isValid: false,
        message: "Expression must have at least 5 parts",
      };
    }
  }

  try {
    parser.parseExpression(expression);
    return { isValid: true };
  } catch (err) {
    return { isValid: false, message: (err as Error).message };
  }
}

export function describeCron(expression: string): string {
  try {
    return cronstrue.toString(expression, {
      verbose: false,
      throwExceptionOnParseError: true,
    });
  } catch (err) {
    return (err as Error).toString() || "Invalid cron expression";
  }
}

export function getNextRuns(expression: string, count: number = 5): Date[] {
  try {
    const interval = parser.parseExpression(expression);
    const dates: Date[] = [];
    for (let i = 0; i < count; i++) {
      dates.push(interval.next().toDate());
    }
    return dates;
  } catch (err) {
    return [];
  }
}
