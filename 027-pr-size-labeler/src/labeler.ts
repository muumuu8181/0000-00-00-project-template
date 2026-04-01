import { FileChange, SizeLabel, LabelThresholds } from './types';
import { isIgnored } from './utils';

export function calculateSize(files: FileChange[], ignorePatterns: string[]): number {
  let totalSize = 0;
  for (const file of files) {
    if (isIgnored(file.filename, ignorePatterns)) {
      continue;
    }
    totalSize += file.additions + file.deletions;
  }
  return totalSize;
}

export function determineLabel(size: number, thresholds: LabelThresholds): SizeLabel {
  if (size <= thresholds.XS) return 'XS';
  if (size <= thresholds.S) return 'S';
  if (size <= thresholds.M) return 'M';
  if (size <= thresholds.L) return 'L';
  return 'XL';
}
