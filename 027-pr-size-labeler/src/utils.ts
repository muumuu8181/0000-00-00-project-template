import { Minimatch } from 'minimatch';

export function isIgnored(filename: string, ignorePatterns: string[]): boolean {
  if (!ignorePatterns || ignorePatterns.length === 0) {
    return false;
  }
  return ignorePatterns.some((pattern) => {
    const mm = new Minimatch(pattern, { dot: true });
    return mm.match(filename);
  });
}
