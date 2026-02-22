import { ShortcutSet, ShortcutStats } from './types';
import { PREDEFINED_SETS } from './data';

const CUSTOM_SETS_KEY = 'shortcut-trainer-custom-sets';
const STATS_KEY = 'shortcut-trainer-stats';

export const getCustomSets = (): ShortcutSet[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(CUSTOM_SETS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveCustomSet = (set: ShortcutSet) => {
  if (typeof window === 'undefined') return;
  const sets = getCustomSets();
  const index = sets.findIndex(s => s.id === set.id);
  if (index >= 0) {
    sets[index] = set;
  } else {
    sets.push(set);
  }
  localStorage.setItem(CUSTOM_SETS_KEY, JSON.stringify(sets));
};

export const deleteCustomSet = (id: string) => {
  if (typeof window === 'undefined') return;
  const sets = getCustomSets();
  const newSets = sets.filter(s => s.id !== id);
  localStorage.setItem(CUSTOM_SETS_KEY, JSON.stringify(newSets));
};

export const getAllSets = (): ShortcutSet[] => {
  return [...PREDEFINED_SETS, ...getCustomSets()];
};

export const getSetById = (id: string): ShortcutSet | undefined => {
  return getAllSets().find(s => s.id === id);
};

export const getStats = (): Record<string, ShortcutStats> => {
  if (typeof window === 'undefined') return {};
  const stored = localStorage.getItem(STATS_KEY);
  return stored ? JSON.parse(stored) : {};
};

export const updateStats = (results: { shortcutId: string; correct: boolean }[]) => {
  if (typeof window === 'undefined') return;
  const stats = getStats();
  results.forEach(({ shortcutId, correct }) => {
    if (!stats[shortcutId]) {
      stats[shortcutId] = { shortcutId, attempts: 0, correct: 0, incorrect: 0 };
    }
    stats[shortcutId].attempts += 1;
    if (correct) {
      stats[shortcutId].correct += 1;
    } else {
      stats[shortcutId].incorrect += 1;
    }
  });
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
};

export const getWeakestShortcuts = (limit: number = 5): ShortcutStats[] => {
  const stats = getStats();
  return Object.values(stats)
    .filter(s => s.attempts > 0)
    .sort((a, b) => {
      // Sort by incorrect percentage, then by total incorrect count
      const aRate = a.incorrect / a.attempts;
      const bRate = b.incorrect / b.attempts;
      if (bRate !== aRate) return bRate - aRate;
      return b.incorrect - a.incorrect;
    })
    .slice(0, limit);
};

export const clearStats = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STATS_KEY);
}
