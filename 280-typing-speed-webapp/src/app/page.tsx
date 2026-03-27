'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTypingGame } from '@/hooks/useTypingGame';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { GameMode } from '@/lib/types';
import { TypingArea } from '@/components/TypingArea';
import { StatsDisplay } from '@/components/StatsDisplay';
import { Heatmap } from '@/components/Heatmap';
import { Leaderboard } from '@/components/Leaderboard';
import { ModeSelector } from '@/components/ModeSelector';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RotateCcw } from 'lucide-react';

export default function Home() {
  const {
    mode, setMode, text, userInput, status, stats, keyStats,
    resetGame, handleInputChange
  } = useTypingGame();

  const { entries, addEntry } = useLeaderboard();
  const savedRef = useRef(false);
  const [customTextBuffer, setCustomTextBuffer] = useState('');
  const [isSettingCustom, setIsSettingCustom] = useState(false);

  // Save score when finished
  useEffect(() => {
    if (status === 'finished' && !savedRef.current) {
      addEntry({
        id: crypto.randomUUID(),
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        mode,
        date: new Date().toISOString()
      });
      savedRef.current = true;
    } else if (status !== 'finished') {
      savedRef.current = false;
    }
  }, [status, stats, mode, addEntry]);

  const handleModeChange = (newMode: GameMode) => {
    if (newMode === 'custom') {
      setIsSettingCustom(true);
      setMode('custom'); // Set mode but wait for text
    } else {
      setIsSettingCustom(false);
      resetGame(newMode);
    }
  };

  const startCustomGame = () => {
    if (customTextBuffer.trim()) {
      setIsSettingCustom(false);
      resetGame('custom', customTextBuffer);
    }
  };

  return (
    <main className="min-h-screen p-8 max-w-5xl mx-auto space-y-8">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl text-slate-900">
          Typing Speed Test
        </h1>
        <p className="text-slate-500">
          Test your typing speed, accuracy, and track your progress.
        </p>
      </header>

      <ModeSelector
        mode={mode}
        onModeChange={handleModeChange}
        disabled={status === 'running'}
      />

      {isSettingCustom ? (
        <Card>
          <CardHeader>
            <CardTitle>Custom Text</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              className="w-full min-h-[150px] p-4 border rounded-md font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-slate-400"
              placeholder="Paste your custom text here..."
              value={customTextBuffer}
              onChange={(e) => setCustomTextBuffer(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => handleModeChange('quotes')}>Cancel</Button>
              <Button onClick={startCustomGame} disabled={!customTextBuffer.trim()}>Start Game</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <StatsDisplay stats={stats} />

          <div className="relative">
            <TypingArea
              text={text}
              userInput={userInput}
              onInputChange={handleInputChange}
              status={status}
              className="bg-white p-6 rounded-lg shadow-sm border min-h-[200px]"
            />

            {status === 'finished' && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-20 rounded-lg">
                <div className="text-center space-y-4 animate-in fade-in zoom-in duration-300 p-8 bg-white shadow-xl rounded-xl border">
                  <h2 className="text-3xl font-bold text-slate-900">Game Over!</h2>
                  <div className="grid grid-cols-2 gap-8 text-left">
                    <div>
                      <div className="text-sm text-slate-500 uppercase">WPM</div>
                      <div className="text-4xl font-bold text-slate-900">{stats.wpm}</div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-500 uppercase">Accuracy</div>
                      <div className="text-4xl font-bold text-slate-900">{stats.accuracy}%</div>
                    </div>
                  </div>
                  <Button onClick={() => resetGame()} size="lg" className="w-full">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Play Again
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Heatmap keyStats={keyStats} />
            <Leaderboard entries={entries} />
          </div>
        </div>
      )}
    </main>
  );
}
