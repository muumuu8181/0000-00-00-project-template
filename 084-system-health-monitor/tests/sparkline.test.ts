import { describe, it, expect } from "vitest";
import { generateSparkline } from "../src/utils/sparkline.js";

describe("generateSparkline", () => {
  it("should return empty string for empty array", () => {
    expect(generateSparkline([])).toBe("");
  });

  it("should handle single value", () => {
    expect(generateSparkline([50])).toBe("▄"); // 50% is roughly middle (index 3 of 8)
    expect(generateSparkline([0])).toBe(" ");
    expect(generateSparkline([100])).toBe("█");
  });

  it("should generate correct sparkline for array", () => {
    const data = [0, 20, 40, 60, 80, 100];
    // 0 -> " "
    // 20 -> "▂"
    // 40 -> "▃"
    // 60 -> "▅" (wait, check scale)
    // 80 -> "▇"
    // 100 -> "█"
    const result = generateSparkline(data);
    expect(result.length).toBe(6);
    expect(result[0]).toBe(" ");
    expect(result[5]).toBe("█");
  });

  it("should clamp values", () => {
    expect(generateSparkline([-10])).toBe(" ");
    expect(generateSparkline([150])).toBe("█");
  });
});
