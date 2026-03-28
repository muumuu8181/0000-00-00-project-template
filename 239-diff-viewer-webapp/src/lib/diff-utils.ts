import { diffLines, Change } from 'diff';

export interface DiffResult {
  changes: Change[];
  addedCount: number;
  removedCount: number;
}

export function computeDiff(original: string, modified: string): DiffResult {
  const changes = diffLines(original, modified);
  let addedCount = 0;
  let removedCount = 0;

  changes.forEach(part => {
    if (part.added) {
      addedCount += part.count || 0;
    }
    if (part.removed) {
      removedCount += part.count || 0;
    }
  });

  return {
    changes,
    addedCount,
    removedCount,
  };
}
