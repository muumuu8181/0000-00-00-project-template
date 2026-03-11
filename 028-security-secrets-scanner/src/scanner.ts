import fs from 'fs';
import { calculateShannonEntropy } from './entropy';
import { SECRET_PATTERNS } from './patterns';

export interface Finding {
  file: string;
  line: number;
  column: number;
  match: string;
  patternName: string;
  description: string;
  entropy: number;
}

const DEFAULT_ENTROPY_THRESHOLD = 4.5;

export class Scanner {
  /**
   * Scans a file for secrets.
   * @param filepath - The path to the file.
   * @returns A promise resolving to an array of findings.
   */
  async scanFile(filepath: string): Promise<Finding[]> {
    try {
      const content = await fs.promises.readFile(filepath, 'utf-8');
      return this.scanContent(content, filepath);
    } catch (error) {
      console.error(`Error reading file ${filepath}:`, error);
      return [];
    }
  }

  /**
   * Scans string content for secrets.
   * @param content - The content to scan.
   * @param filepath - The source filepath (for reporting).
   * @returns An array of findings.
   */
  scanContent(content: string, filepath: string = 'unknown'): Finding[] {
    const findings: Finding[] = [];
    const lines = content.split('\n');

    // Pre-compile regexes with 'g' flag for repeated execution
    const patterns = SECRET_PATTERNS.map((p) => ({
      ...p,
      regex: new RegExp(p.pattern, 'g'),
    }));

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      for (const pattern of patterns) {
        // Reset lastIndex for each line as we reuse the regex object
        pattern.regex.lastIndex = 0;

        let match;
        while ((match = pattern.regex.exec(line)) !== null) {
          const matchedString = match[0];
          const entropy = calculateShannonEntropy(matchedString);

          // Logic to filter false positives
          // For Generic API Key, enforce entropy check
          if (pattern.name === 'Generic API Key') {
            if (entropy < DEFAULT_ENTROPY_THRESHOLD) {
              continue;
            }
          }

          findings.push({
            file: filepath,
            line: i + 1,
            column: match.index + 1,
            match: matchedString,
            patternName: pattern.name,
            description: pattern.description,
            entropy,
          });
        }
      }
    }

    return findings;
  }
}
