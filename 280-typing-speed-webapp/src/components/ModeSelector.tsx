import React from 'react';
import { GameMode } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Quote, Code, Pencil } from 'lucide-react';

interface ModeSelectorProps {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  disabled?: boolean;
}

export function ModeSelector({ mode, onModeChange, disabled }: ModeSelectorProps) {
  const modes: { id: GameMode; label: string; icon: React.ReactNode }[] = [
    { id: 'quotes', label: 'Quotes', icon: <Quote className="w-4 h-4 mr-2" /> },
    { id: 'code', label: 'Code', icon: <Code className="w-4 h-4 mr-2" /> },
    { id: 'custom', label: 'Custom', icon: <Pencil className="w-4 h-4 mr-2" /> },
  ];

  return (
    <div className="flex space-x-2 justify-center mb-6">
      {modes.map((m) => (
        <Button
          key={m.id}
          variant={mode === m.id ? 'default' : 'outline'}
          onClick={() => onModeChange(m.id)}
          disabled={disabled}
          className={cn("w-32 transition-all", mode === m.id ? "shadow-md scale-105" : "text-slate-500")}
        >
          {m.icon}
          {m.label}
        </Button>
      ))}
    </div>
  );
}
