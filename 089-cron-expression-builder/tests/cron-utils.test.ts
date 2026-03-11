import { describe, it, expect } from "vitest";
import { validateCron, describeCron, getNextRuns } from "../src/lib/cron-utils";

describe("Cron Utils", () => {
  describe("validateCron", () => {
    it("should return true for valid cron expression", () => {
      expect(validateCron("* * * * *").isValid).toBe(true);
      expect(validateCron("0 12 * * MON").isValid).toBe(true);
    });

    it("should return false for invalid cron expression", () => {
      expect(validateCron("invalid").isValid).toBe(false);
      expect(validateCron("* * * *").isValid).toBe(false); // Too short
    });

    it("should return false for empty expression", () => {
      expect(validateCron("").isValid).toBe(false);
    });
  });

  describe("describeCron", () => {
    it("should describe a valid cron expression", () => {
      expect(describeCron("* * * * *")).toBe("Every minute");
      expect(describeCron("0 0 * * *")).toBe("At 12:00 AM");
    });

    it("should return error message for invalid cron expression", () => {
      // cronstrue throws, but we catch it
      expect(describeCron("invalid")).toMatch(/Error|Invalid/);
    });
  });

  describe("getNextRuns", () => {
    it("should return next 5 runs by default", () => {
      const runs = getNextRuns("* * * * *");
      expect(runs).toHaveLength(5);
    });

    it("should return correct number of runs", () => {
      const runs = getNextRuns("* * * * *", 3);
      expect(runs).toHaveLength(3);
    });

    it("should return empty array for invalid cron", () => {
      const runs = getNextRuns("invalid");
      expect(runs).toEqual([]);
    });
  });
});
