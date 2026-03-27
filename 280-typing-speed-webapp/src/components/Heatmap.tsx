import React from 'react';
import { KeyStats } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface HeatmapProps {
  keyStats: KeyStats;
}

const KEYBOARD_LAYOUT = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\''],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/']
];

export function Heatmap({ keyStats }: HeatmapProps) {
  const getIntensityColor = (errors: number) => {
    if (errors === 0) return "bg-slate-100 text-slate-900";
    if (errors < 3) return "bg-yellow-200 text-yellow-900";
    if (errors < 5) return "bg-orange-300 text-orange-900";
    return "bg-red-400 text-red-900 font-bold";
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">Error Heatmap</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 items-center">
        {KEYBOARD_LAYOUT.map((row, i) => (
          <div key={i} className="flex gap-1 justify-center">
            {row.map((key) => {
              const errors = keyStats[key] || 0;
              return (
                <div
                  key={key}
                  className={cn(
                    "w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded uppercase text-sm font-medium transition-colors",
                    getIntensityColor(errors),
                    "border border-slate-200"
                  )}
                  title={`Errors: ${errors}`}
                >
                  {key}
                </div>
              );
            })}
          </div>
        ))}
        <div className="flex gap-4 mt-4 text-xs text-slate-500">
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-slate-100 border"></span> 0</div>
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-200 border"></span> 1-2</div>
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-orange-300 border"></span> 3-4</div>
          <div className="flex items-center gap-1"><span className="w-3 h-3 bg-red-400 border"></span> 5+</div>
        </div>
      </CardContent>
    </Card>
  );
}
