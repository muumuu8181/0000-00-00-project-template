import { describe, it, expect } from "vitest";
import { generateIds, formatOutput, IdType } from "../src/utils/generators";
import { validate as uuidValidate, version as uuidVersion } from "uuid";
import { isCuid } from "@paralleldrive/cuid2";

describe("generateIds", () => {
  it("generates UUID v4 correctly", () => {
    const [id] = generateIds({ type: "uuidv4", count: 1 });
    expect(uuidValidate(id)).toBe(true);
    expect(uuidVersion(id)).toBe(4);
  });

  it("generates UUID v1 correctly", () => {
    const [id] = generateIds({ type: "uuidv1", count: 1 });
    expect(uuidValidate(id)).toBe(true);
    expect(uuidVersion(id)).toBe(1);
  });

  it("generates UUID v5 correctly", () => {
    const namespace = "6ba7b810-9dad-11d1-80b4-00c04fd430c8"; // URL namespace
    const name = "example.com";
    const [id] = generateIds({ type: "uuidv5", count: 1, namespace, name });
    expect(uuidValidate(id)).toBe(true);
    expect(uuidVersion(id)).toBe(5);
    // Deterministic check
    expect(id).toBe("cfbff0d1-9375-5685-968c-48ce8b15ae17");
  });

  it("generates UUID v7 correctly", () => {
    const [id] = generateIds({ type: "uuidv7", count: 1 });
    expect(uuidValidate(id)).toBe(true);
    expect(uuidVersion(id)).toBe(7);
  });

  it("generates NanoID correctly", () => {
    const [id] = generateIds({ type: "nanoid", count: 1 });
    expect(id).toBeDefined();
    expect(id.length).toBe(21); // Default length
  });

  it("generates NanoID with custom length", () => {
    const [id] = generateIds({ type: "nanoid", count: 1, nanoidLength: 10 });
    expect(id.length).toBe(10);
  });

  it("generates CUID correctly", () => {
    const [id] = generateIds({ type: "cuid", count: 1 });
    expect(isCuid(id)).toBe(true);
  });

  it("handles bulk generation", () => {
    const count = 5;
    const ids = generateIds({ type: "uuidv4", count });
    expect(ids).toHaveLength(count);
    ids.forEach((id) => expect(uuidValidate(id)).toBe(true));
  });

  it("handles uppercase option", () => {
    const [id] = generateIds({ type: "uuidv4", count: 1, uppercase: true });
    expect(id).toBe(id.toUpperCase());
  });

  it("handles no-dashes option", () => {
    const [id] = generateIds({ type: "uuidv4", count: 1, noDashes: true });
    expect(id).not.toContain("-");
    expect(id.length).toBe(32);
  });

  it("throws error for missing namespace/name in UUID v5", () => {
    expect(() => generateIds({ type: "uuidv5", count: 1 })).toThrow();
  });

  it("throws error for invalid namespace in UUID v5", () => {
    expect(() =>
      generateIds({ type: "uuidv5", count: 1, namespace: "invalid", name: "foo" })
    ).toThrow();
  });

  it("throws error for unknown type", () => {
    // @ts-ignore
    expect(() => generateIds({ type: "unknown", count: 1 })).toThrow();
  });
});

describe("formatOutput", () => {
  it("formats as list (default)", () => {
    const ids = ["id1", "id2"];
    const output = formatOutput(ids, false);
    expect(output).toBe("id1\nid2");
  });

  it("formats as JSON array", () => {
    const ids = ["id1", "id2"];
    const output = formatOutput(ids, true);
    expect(output).toBe('[\n  "id1",\n  "id2"\n]');
  });
});
