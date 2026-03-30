import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import Ajv from "ajv";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatJson(json: string, indent: number = 2): string {
  try {
    const parsed = JSON.parse(json);
    return JSON.stringify(parsed, null, indent);
  } catch (e) {
    throw new Error("Invalid JSON");
  }
}

export function validateJson(json: string, schema: string): { valid: boolean; errors?: string[] } {
  try {
    const parsedJson = JSON.parse(json);
    let parsedSchema;
    try {
        parsedSchema = JSON.parse(schema);
    } catch {
        return { valid: false, errors: ["Invalid Schema JSON"] };
    }

    const ajv = new Ajv({ allErrors: true });
    // Ajv might throw if schema itself is invalid (logic-wise, not syntax-wise)
    try {
        const validate = ajv.compile(parsedSchema);
        const valid = validate(parsedJson);

        if (valid) {
          return { valid: true };
        } else {
          return {
            valid: false,
            errors: validate.errors?.map((err) => `${err.instancePath} ${err.message}`.trim()) || ["Unknown error"],
          };
        }
    } catch (err: any) {
        return { valid: false, errors: [`Schema compilation error: ${err.message}`] };
    }
  } catch (e) {
    return { valid: false, errors: ["Invalid JSON content"] };
  }
}
