import JSON5 from 'json5';

export function detectFormat(text: string): 'json' | 'xml' | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  // JSON/JSON5 Detection
  // Strictly require starting with { or [ to avoid false positives (like numbers or quoted strings)
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      JSON5.parse(trimmed);
      return 'json';
    } catch {
      // Not valid JSON/JSON5
    }
  }

  // XML Detection
  // Must start with < and end with >
  if (trimmed.startsWith('<') && trimmed.endsWith('>')) {
    // Exclude HTML5 doctype
    if (/^\s*<!DOCTYPE\s+html/i.test(trimmed)) {
      return null;
    }

    // Attempt to parse as XML if DOMParser is available
    if (typeof DOMParser !== 'undefined') {
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(trimmed, 'text/xml');
        // Check for parser errors
        const error = doc.getElementsByTagName('parsererror');
        if (error.length > 0) {
          return null;
        }
        // Check if it parsed as HTML (some browsers might fallback, but text/xml usually strict)
        // If it has <html> tag at root, treat as HTML unless it is strict XML (XHTML)
        // For API response beautifier, we usually want to avoid formatting normal web pages.
        // If root is html, return null.
        if (doc.documentElement.nodeName.toLowerCase() === 'html') {
          // Edge case: API returning <html>...</html> as XML?
          // Usually valid XML, but we shouldn't hijack normal pages.
          return null;
        }
        return 'xml';
      } catch {
        return null;
      }
    } else {
      // Fallback for environments without DOMParser (unlikely in Chrome Extension)
      // Heuristic: <tag>...</tag>
      if (/^<[a-z0-9:._-]+/i.test(trimmed)) {
        return 'xml';
      }
    }
  }

  return null;
}
