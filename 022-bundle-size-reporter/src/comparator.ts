import { BundleStats, ComparisonResult } from './types';

export function compareStats(base: BundleStats, current: BundleStats): ComparisonResult[] {
  const results: ComparisonResult[] = [];
  const baseMap = new Map(base.assets.map((a) => [a.name, a.size]));
  const currentMap = new Map(current.assets.map((a) => [a.name, a.size]));

  const allNames = new Set([...baseMap.keys(), ...currentMap.keys()]);

  for (const name of allNames) {
    const baseSize = baseMap.get(name) || 0;
    const currentSize = currentMap.get(name) || 0;
    const diff = currentSize - baseSize;

    let diffPercentage = 0;
    if (baseSize > 0) {
      diffPercentage = (diff / baseSize) * 100;
    } else if (currentSize > 0) {
      diffPercentage = 100; // New file
    }

    results.push({
      assetName: name,
      baseSize,
      currentSize,
      diff,
      diffPercentage,
      isNew: baseSize === 0 && currentSize > 0,
      isDeleted: baseSize > 0 && currentSize === 0,
    });
  }

  // Sort by absolute diff descending (most significant changes first)
  // Actually, users usually care about increases (positive diff) first.
  return results.sort((a, b) => b.diff - a.diff);
}
