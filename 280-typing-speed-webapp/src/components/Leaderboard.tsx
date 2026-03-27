import React from 'react';
import { LeaderboardEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export function Leaderboard({ entries }: LeaderboardProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Leaderboard</CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-slate-500 text-center py-4">No scores yet. Play to join!</div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-4 text-xs font-semibold text-slate-500 uppercase tracking-wider pb-2 border-b">
              <div>Date</div>
              <div>Mode</div>
              <div className="text-right">WPM</div>
              <div className="text-right">Acc</div>
            </div>
            {entries.slice(0, 10).map((entry, index) => (
              <div key={index} className="grid grid-cols-4 text-sm py-1 border-b last:border-0 hover:bg-slate-50 transition-colors">
                <div className="truncate text-slate-500">
                  {new Date(entry.date).toLocaleDateString()}
                </div>
                <div className="capitalize font-medium text-slate-700">{entry.mode}</div>
                <div className="text-right font-bold text-slate-900">{entry.wpm}</div>
                <div className="text-right font-medium text-slate-600">{entry.accuracy}%</div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
