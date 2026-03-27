import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Stats } from '@/lib/types';

interface StatsDisplayProps {
  stats: Stats;
}

export function StatsDisplay({ stats }: StatsDisplayProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-6">
          <div className="text-4xl font-bold text-slate-900">{stats.wpm}</div>
          <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">WPM</div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-center justify-center p-6">
          <div className="text-4xl font-bold text-slate-900">{stats.accuracy}%</div>
          <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Accuracy</div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-center justify-center p-6">
          <div className="text-4xl font-bold text-slate-900">{Math.floor(stats.timeElapsed)}s</div>
          <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Time</div>
        </CardContent>
      </Card>
    </div>
  );
}
