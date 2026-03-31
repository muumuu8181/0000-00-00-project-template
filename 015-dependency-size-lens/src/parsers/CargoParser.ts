
import * as vscode from 'vscode';
import { PackageParser, Dependency } from './PackageParser';

export class CargoParser implements PackageParser {
  async parse(document: vscode.TextDocument): Promise<Dependency[]> {
    const dependencies: Dependency[] = [];
    const text = document.getText();
    const lines = text.split(/\r?\n/);

    let insideDependencies = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (line.startsWith('[')) {
        if (/^\[.*dependencies.*\]/.test(line)) {
          insideDependencies = true;
        } else {
          insideDependencies = false;
        }
        continue;
      }

      if (!insideDependencies || !line || line.startsWith('#')) {
        continue;
      }

      // Parse dependency line
      // format: name = "version"
      // or: name = { version = "version", ... }

      const simpleMatch = line.match(/^([a-zA-Z0-9_\-]+)\s*=\s*["']([^"']+)["']/);
      if (simpleMatch) {
        dependencies.push({
          name: simpleMatch[1],
          version: simpleMatch[2],
          range: document.lineAt(i).range
        });
        continue;
      }

      // Complex match: name = { ... version = "1.2.3" ... }
      // This regex is tricky.
      // name = { version = "1.2.3", features = ["extras"] }
      const complexMatch = line.match(/^([a-zA-Z0-9_\-]+)\s*=\s*\{/);
      if (complexMatch) {
         const name = complexMatch[1];
         // Extract version from inside braces
         const versionMatch = line.match(/version\s*=\s*["']([^"']+)["']/);
         const version = versionMatch ? versionMatch[1] : '';

         dependencies.push({
          name,
          version,
          range: document.lineAt(i).range
        });
        continue;
      }
    }

    return dependencies;
  }
}
