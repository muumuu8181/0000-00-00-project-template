
import * as vscode from 'vscode';
import { PackageParser, Dependency } from './PackageParser';

export class PipParser implements PackageParser {
  async parse(document: vscode.TextDocument): Promise<Dependency[]> {
    const dependencies: Dependency[] = [];
    const text = document.getText();
    // Handle CRLF and LF
    const lines = text.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith('#') || line.startsWith('-')) {
        continue;
      }

      // Basic parsing: split by operators ==, >=, <=, >, <, ~=, ===
      // Just extract package name.
      // Usually name is at start.
      // E.g. requests==2.25.1
      // Regex to capture name (group 1) and optional version part
      const match = line.match(/^([a-zA-Z0-9_\-\.]+)(?:([<>=!~]+)(.*))?/);
      if (match) {
        const name = match[1];
        // match[3] is the version string if operator is present
        // If multiple specs (e.g. >=1.0, <2.0), match[3] captures "1.0, <2.0" roughly or just first part depending on greedy
        // But for CodeLens size check, exact version is best, or we just pass the whole string.
        // Bundlephobia/PyPI might handle "1.0" but not complex ranges easily without resolver.
        // We extract the first version number we see.
        let version = '';
        if (match[3]) {
           version = match[3].trim().split(',')[0];
        }

        const lineRange = document.lineAt(i).range;
        dependencies.push({
          name,
          version,
          range: lineRange
        });
      }
    }
    return dependencies;
  }
}
