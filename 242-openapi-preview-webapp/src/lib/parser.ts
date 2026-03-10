import yaml from "js-yaml";

export interface OpenAPISpec {
  openapi?: string;
  swagger?: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  paths: Record<string, any>;
  components?: Record<string, any>;
  [key: string]: any;
}

export class ParserError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParserError";
  }
}

export function parseSpec(input: string): OpenAPISpec {
  if (!input || input.trim() === "") {
    throw new ParserError("Input is empty.");
  }

  let parsed: any;
  try {
    // Try JSON first
    parsed = JSON.parse(input);
  } catch (e) {
    try {
      // Try YAML
      parsed = yaml.load(input);
    } catch (yamlErr) {
      throw new ParserError("Invalid JSON or YAML format.");
    }
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new ParserError("Parsed content is not an object.");
  }

  // Basic validation
  if (!parsed.openapi && !parsed.swagger) {
    throw new ParserError("Missing 'openapi' or 'swagger' version field.");
  }

  if (!parsed.info) {
    throw new ParserError("Missing 'info' object.");
  }

  if (!parsed.paths) {
    throw new ParserError("Missing 'paths' object.");
  }

  return parsed as OpenAPISpec;
}
