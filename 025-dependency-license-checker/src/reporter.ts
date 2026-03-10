import { ScanResult } from './types';
import fs from 'fs/promises';

export class Reporter {
  async generateMarkdown(results: ScanResult[], outputPath?: string): Promise<string> {
    const violations = results.filter((r) => !r.isAllowed);
    const passed = results.filter((r) => r.isAllowed);

    let md = '# Dependency License Report\n\n';
    md += `**Total Dependencies:** ${results.length}\n`;
    md += `**Violations:** ${violations.length}\n`;
    md += `**Passed:** ${passed.length}\n\n`;

    if (violations.length > 0) {
      md += '## Violations\n\n';
      md += '| Dependency | License | Reason |\n';
      md += '|---|---|---|\n';
      for (const v of violations) {
        const license = Array.isArray(v.dependencyInfo.licenses)
          ? v.dependencyInfo.licenses.join(', ')
          : v.dependencyInfo.licenses;
        md += `| ${v.dependencyInfo.name}@${v.dependencyInfo.version || '?'} | ${license} | ${v.violationReason} |\n`;
      }
      md += '\n';
    }

    if (passed.length > 0) {
      md += '## Passed\n\n';
      md += '<details><summary>Click to expand</summary>\n\n';
      md += '| Dependency | License |\n';
      md += '|---|---|\n';
      for (const p of passed) {
        const license = Array.isArray(p.dependencyInfo.licenses)
          ? p.dependencyInfo.licenses.join(', ')
          : p.dependencyInfo.licenses;
        md += `| ${p.dependencyInfo.name}@${p.dependencyInfo.version || '?'} | ${license} |\n`;
      }
      md += '\n</details>\n';
    }

    if (outputPath) {
      await fs.writeFile(outputPath, md);
    }
    return md;
  }

  async generateJson(results: ScanResult[], outputPath?: string): Promise<string> {
    const json = JSON.stringify(results, null, 2);
    if (outputPath) {
      await fs.writeFile(outputPath, json);
    }
    return json;
  }
}
