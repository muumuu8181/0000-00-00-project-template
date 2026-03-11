#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { Scanner, Finding } from './scanner';

async function walk(dir: string): Promise<string[]> {
  const files: string[] = [];
  try {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (
          entry.name === 'node_modules' ||
          entry.name === '.git' ||
          entry.name === 'dist' ||
          entry.name === '.github'
        )
          continue;
        files.push(...(await walk(fullPath)));
      } else {
        files.push(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error);
  }
  return files;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Usage: security-secrets-scanner scan <path>');
    process.exit(1);
  }

  const command = args[0];
  if (command === 'scan') {
    const targetPath = args[1];
    if (!targetPath) {
      console.error('Please specify a path to scan.');
      process.exit(1);
    }

    const scanner = new Scanner();
    let findings: Finding[] = [];

    try {
      const stats = await fs.promises.stat(targetPath);
      if (stats.isDirectory()) {
        const files = await walk(targetPath);
        console.log(`Scanning ${files.length} files in ${targetPath}...`);
        for (const file of files) {
          const fileFindings = await scanner.scanFile(file);
          findings.push(...fileFindings);
        }
      } else {
        console.log(`Scanning file ${targetPath}...`);
        findings = await scanner.scanFile(targetPath);
      }

      if (findings.length > 0) {
        console.error('\n\x1b[31m[FAIL] Secrets found!\x1b[0m\n');
        findings.forEach((f) => {
          console.error(
            `\x1b[33m${f.file}:${f.line}:${f.column}\x1b[0m - \x1b[36m${f.patternName}\x1b[0m: ${f.description} (Entropy: ${f.entropy.toFixed(2)})`,
          );
        });
        process.exit(1);
      } else {
        console.log('\n\x1b[32m[PASS] No secrets found.\x1b[0m');
        process.exit(0);
      }
    } catch (error) {
      console.error('Error scanning path:', error);
      process.exit(1);
    }
  } else {
    console.log(`Unknown command: ${command}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { main }; // For testing if needed
