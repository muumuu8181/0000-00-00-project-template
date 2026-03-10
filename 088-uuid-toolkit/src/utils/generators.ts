import {
  v1 as uuidv1,
  v4 as uuidv4,
  v5 as uuidv5,
  v7 as uuidv7,
  validate as uuidValidate,
} from "uuid";
import { nanoid } from "nanoid";
import { createId as cuid2 } from "@paralleldrive/cuid2";

export type IdType =
  | "uuidv1"
  | "uuidv4"
  | "uuidv5"
  | "uuidv7"
  | "nanoid"
  | "cuid";

export interface GeneratorOptions {
  type: IdType;
  count: number;
  uppercase?: boolean;
  noDashes?: boolean; // Only for UUID
  namespace?: string; // Only for UUID v5
  name?: string; // Only for UUID v5
  nanoidLength?: number; // Optional custom length for nanoid
}

export function generateIds(options: GeneratorOptions): string[] {
  const { type, count, uppercase, noDashes, namespace, name, nanoidLength } =
    options;
  const results: string[] = [];

  for (let i = 0; i < count; i++) {
    let id = "";

    switch (type) {
      case "uuidv1":
        id = uuidv1();
        break;
      case "uuidv4":
        id = uuidv4();
        break;
      case "uuidv5":
        if (!namespace || !name) {
          throw new Error("Namespace and Name are required for UUID v5");
        }
        if (!uuidValidate(namespace)) {
          throw new Error("Invalid Namespace UUID for UUID v5");
        }
        id = uuidv5(name, namespace);
        break;
      case "uuidv7":
        id = uuidv7();
        break;
      case "nanoid":
        id = nanoid(nanoidLength);
        break;
      case "cuid":
        id = cuid2();
        break;
      default:
        throw new Error(`Unknown ID type: ${type}`);
    }

    // Apply formatting
    if (type.startsWith("uuid")) {
      if (noDashes) {
        id = id.replace(/-/g, "");
      }
    }

    if (uppercase) {
      id = id.toUpperCase();
    }

    results.push(id);
  }

  return results;
}

export function formatOutput(ids: string[], asArray: boolean): string {
  if (asArray) {
    return JSON.stringify(ids, null, 2);
  }
  return ids.join("\n");
}
