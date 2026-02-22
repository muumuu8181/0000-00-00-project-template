"use client";
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { getWeakestShortcuts, getAllSets } from '@/lib/storage';
import { ShortcutStats, ShortcutSet } from '@/lib/types';

export function StatsDisplay() {
  const [weakest, setWeakest] = useState<ShortcutStats[]>([]);
  const [sets, setSets] = useState<ShortcutSet[]>([]);

  useEffect(() => {
    setSets(getAllSets());
    setWeakest(getWeakestShortcuts());
  }, []);

  const getShortcutDetails = (id: string) => {
    for (const set of sets) {
        const found = set.shortcuts.find(s => s.id === id);
        if (found) return found;
    }
    return null;
  }

  if (weakest.length === 0) {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Your Progress</CardTitle>
                <CardDescription>Start practicing to track your weak spots!</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                    No data available yet.
                </div>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Weakest Shortcuts</CardTitle>
        <CardDescription>Focus on these to improve.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
            {weakest.map(stat => {
                const details = getShortcutDetails(stat.shortcutId);
                if (!details) return null;
                const accuracy = Math.round((stat.correct / stat.attempts) * 100);

                return (
                    <li key={stat.shortcutId} className="flex justify-between items-center border-b pb-2 last:border-0 last:pb-0">
                        <div>
                            <p className="font-medium">{details.action}</p>
                            <p className="text-sm text-muted-foreground font-mono bg-muted px-1 rounded inline-block mt-1">{details.keys}</p>
                        </div>
                        <div className="text-right">
                            <span className="text-destructive font-bold text-sm">{100 - accuracy}% Error Rate</span>
                            <p className="text-xs text-muted-foreground">{stat.incorrect} misses / {stat.attempts} tries</p>
                        </div>
                    </li>
                )
            })}
        </ul>
      </CardContent>
    </Card>
  );
}
