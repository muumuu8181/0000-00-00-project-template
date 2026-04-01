import { describe, it, expect } from "vitest";
import { calculateComplexity, calculateFileMetrics } from "../src/utils/metrics";

describe("calculateComplexity", () => {
  it("should return 0 for empty content", () => {
    expect(calculateComplexity("")).toBe(0);
  });

  it("should count complexity keywords", () => {
    const code = `
      if (true) {
        for (let i=0; i<10; i++) {
          console.log(i);
        }
      }
    `;
    expect(calculateComplexity(code)).toBe(2);
  });
});

describe("calculateFileMetrics", () => {
  it("should return lines and complexity", () => {
    const code = "line1\nline2\nif(a){}";
    const metrics = calculateFileMetrics(code);
    expect(metrics.lines).toBe(3);
    expect(metrics.complexity).toBe(1);
  });
});
