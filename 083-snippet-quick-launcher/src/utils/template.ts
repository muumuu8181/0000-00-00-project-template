export function extractVariables(content: string): string[] {
  const regex = /\{\{\s*([\w\d]+)\s*\}\}/g;
  const matches = [...content.matchAll(regex)];
  return Array.from(new Set(matches.map((m) => m[1])));
}

export function fillTemplate(content: string, values: Record<string, string>): string {
  return content.replace(/\{\{\s*([\w\d]+)\s*\}\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      return values[key];
    }
    return match;
  });
}
