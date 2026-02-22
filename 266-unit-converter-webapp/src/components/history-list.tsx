"use client";

import { useEffect, useState } from "react";
import { HistoryItem, getHistory, clearHistory } from "@/lib/history";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";

export function HistoryList({ trigger }: { trigger: number }) {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, [trigger]);

  const handleClear = () => {
    clearHistory();
    setHistory([]);
  };

  if (history.length === 0) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <CardTitle className="text-lg">History</CardTitle>
        <Button variant="ghost" onClick={handleClear} className="h-8 px-2 text-xs">
          Clear
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {history.map((item) => (
          <div key={item.id} className="flex flex-col sm:flex-row justify-between text-sm border-b pb-2 last:border-0 last:pb-0">
             <span className="font-medium">
                {item.fromValue} {item.fromUnit} &rarr; {Number(item.toValue.toPrecision(6))} {item.toUnit}
             </span>
             <span className="text-slate-500 text-xs sm:text-right">
               {new Date(item.timestamp).toLocaleString()}
             </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
