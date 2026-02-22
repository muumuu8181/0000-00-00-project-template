"use client";

import { useState } from "react";
import { ConverterForm } from "@/components/converter-form";
import { HistoryList } from "@/components/history-list";

export default function Home() {
  const [historyTrigger, setHistoryTrigger] = useState(0);

  const handleConversion = () => {
    setHistoryTrigger(prev => prev + 1);
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
         <h1 className="text-3xl font-bold tracking-tight">Unit Converter</h1>
         <p className="text-slate-500">Convert between Length, Weight, Temperature, Area, Volume, Speed, and Data Size.</p>
      </div>

      <ConverterForm onConversion={handleConversion} />

      <HistoryList trigger={historyTrigger} />
    </div>
  );
}
