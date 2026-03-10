"use client";
import { useState } from 'react';
import { SetSelector } from '@/components/SetSelector';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { StatsDisplay } from '@/components/StatsDisplay';
import { useRouter } from 'next/navigation';
import { BrainCircuit, BookOpen } from 'lucide-react';

export default function Home() {
  const [selectedSet, setSelectedSet] = useState('vscode-default');
  const router = useRouter();

  const handleStart = (mode: 'flashcards' | 'quiz') => {
    router.push(`/trainer?mode=${mode}&setId=${selectedSet}`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
      <div className="space-y-8">
        <section>
          <div className="mb-6">
            <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-2">Master Your Keys</h1>
            <p className="text-muted-foreground text-lg">Select a platform and start building muscle memory.</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Choose Your Weapon</CardTitle>
              <CardDescription>Select the shortcut set you want to practice.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Shortcut Set</label>
                <SetSelector selectedId={selectedSet} onSelect={setSelectedSet} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button onClick={() => handleStart('flashcards')} className="h-32 text-lg flex flex-col gap-3 hover:border-primary transition-all" variant="outline">
                  <BookOpen className="h-8 w-8 text-primary" />
                  <span>Flashcards</span>
                </Button>
                <Button onClick={() => handleStart('quiz')} className="h-32 text-lg flex flex-col gap-3 transition-all hover:scale-105">
                  <BrainCircuit className="h-8 w-8" />
                  <span>Quiz Mode</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      <div className="space-y-8 h-full">
         <StatsDisplay />
      </div>
    </div>
  );
}
