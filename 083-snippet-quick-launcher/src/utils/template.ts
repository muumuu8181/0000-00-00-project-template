/**
 * Extracts variable names from a template string.
 * Supports format: {{variableName}}
 * Whitespace inside braces is ignored: {{ variableName }} -> variableName
 */
export function extractVariables(template: string): string[] {
  const variableSet = new Set<string>();
  // Match {{ key }} where key allows alphanumeric, underscore, and dash.
  const regex = /\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g;
  let match;
  while ((match = regex.exec(template)) !== null) {
    if (match[1]) {
      variableSet.add(match[1].trim());
    }
  }
  return Array.from(variableSet);
}

/**
 * Replaces variables in a template string with provided values.
 * If a value is missing for a key, the placeholder is preserved.
 */
export function fillTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (match, key) => {
    const trimmedKey = key.trim();
    if (Object.prototype.hasOwnProperty.call(values, trimmedKey)) {
      return values[trimmedKey];
    }
    return match;
  });
}
