import React from 'react';
import { Layers } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b bg-background">
      <div className="container mx-auto px-4 h-16 flex items-center gap-2">
        <Layers className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">UUID Generator</h1>
      </div>
    </header>
  );
}
