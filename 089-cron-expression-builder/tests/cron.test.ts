import { describe, it, expect } from "vitest";
import { parseCronExpression } from "../src/lib/cron";

describe("Cron Parser", () => {
  it("should parse a valid cron expression", () => {
    const result = parseCronExpression("* * * * *");
    expect(result.isValid).toBe(true);
    expect(result.description).toBeTruthy();
    expect(result.nextRuns).toHaveLength(5);
  });

  it("should handle complex cron expressions", () => {
    // 9 AM to 5 PM on weekdays
    const result = parseCronExpression("0 9-17 * * 1-5");
    expect(result.isValid).toBe(true);
    expect(result.description).toBeTruthy();
    expect(result.nextRuns).toHaveLength(5);
  });

  it("should return invalid for incorrect cron strings", () => {
    const result = parseCronExpression("invalid cron");
    expect(result.isValid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it("should handle empty strings", () => {
    const result = parseCronExpression("");
    expect(result.isValid).toBe(false);
    expect(result.error).toBe("Empty expression");
  });

  it("should return next runs relative to now", () => {
    const result = parseCronExpression("0 0 1 1 *"); // Yearly
    expect(result.isValid).toBe(true);
    expect(result.nextRuns).toHaveLength(5);
    expect(result.nextRuns![0].getMonth()).toBe(0); // January (0-indexed)
    expect(result.nextRuns![0].getDate()).toBe(1);
  });
});
