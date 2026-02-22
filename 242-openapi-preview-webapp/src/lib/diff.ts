import diff, { Difference } from "microdiff";
import { OpenAPISpec } from "./parser";

export type ChangeType = "CREATE" | "REMOVE" | "CHANGE";

export interface SpecChange {
  type: ChangeType;
  path: (string | number)[];
  value?: any;
  oldValue?: any;
}

export function compareSpecs(oldSpec: OpenAPISpec, newSpec: OpenAPISpec): SpecChange[] {
  // Use microdiff for structural comparison
  // microdiff returns a list of differences
  const differences: Difference[] = diff(oldSpec, newSpec);

  // We can enrich or filter these differences if needed.
  // For now, we return the raw differences but type them strongly.
  return differences.map((d) => ({
    type: d.type as ChangeType,
    path: d.path,
    value: d.value,
    oldValue: d.oldValue,
  }));
}

// Helper to check if a change is potentially breaking
// A removal is potentially breaking if it's a path, operation, or parameter.
export function isBreakingChange(change: SpecChange): boolean {
  if (change.type === "REMOVE") {
    // Removing paths, components, or required fields
    if (change.path[0] === "paths") return true;
    if (change.path[0] === "components" && change.path[1] === "schemas") return true;
    // Removing parameters might be breaking
    if (change.path.includes("parameters")) return true;
    // Removing required property
    if (change.path.includes("required")) return true;
  }

  if (change.type === "CHANGE") {
    // Changing types is breaking
    if (change.path.includes("type")) return true;
    // Changing required status to true (this logic is tricky with microdiff alone, but let's approximate)
  }

  return false;
}
