import { useState, useEffect, useCallback } from 'react';
import { LeaderboardEntry } from '@/lib/types';

const STORAGE_KEY = 'typing-speed-leaderboard';

export function useLeaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse leaderboard', e);
      }
    }
  }, []);

  const addEntry = useCallback((entry: LeaderboardEntry) => {
    setEntries(prev => {
      const newEntries = [...prev, entry]
        .sort((a, b) => b.wpm - a.wpm) // Sort by WPM descending
        .slice(0, 50); // Keep top 50

      localStorage.setItem(STORAGE_KEY, JSON.stringify(newEntries));
      return newEntries;
    });
  }, []);

  return { entries, addEntry };
}
