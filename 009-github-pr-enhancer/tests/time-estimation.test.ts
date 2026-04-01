import { describe, it, expect } from "vitest";
import { estimateReviewTime } from "../src/utils/time-estimation";

describe("estimateReviewTime", () => {
  it("should estimate time based on lines", () => {
    // 20 lines -> 1 min. Complexity 0 -> factor 1.
    expect(estimateReviewTime(20, 0)).toBe(1);
  });

  it("should increase time with complexity", () => {
    // 20 lines -> 1 min. Complexity 20 -> factor 2 (1 + 1). Total 2 mins.
    expect(estimateReviewTime(20, 20)).toBe(2);
  });

  it("should handle large inputs", () => {
    expect(estimateReviewTime(1000, 0)).toBe(50);
  });
});
