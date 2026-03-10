"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/Card';
import { Shortcut } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from './ui/Button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface FlashcardProps {
  shortcut: Shortcut;
  onNext?: () => void;
  onPrev?: () => void;
  currentIndex: number;
  total: number;
}

export function Flashcard({ shortcut, onNext, onPrev, currentIndex, total }: FlashcardProps) {
  const [showAnswer, setShowAnswer] = useState(false);

  // Reset state when shortcut changes
  useEffect(() => {
    setShowAnswer(false);
  }, [shortcut]);

  const toggle = () => setShowAnswer(!showAnswer);

  return (
    <div className="flex flex-col items-center space-y-4 w-full max-w-md mx-auto">
      <div className="w-full text-right text-sm text-muted-foreground">
        {currentIndex + 1} / {total}
      </div>

      <Card
        className={cn(
            "w-full h-64 flex items-center justify-center cursor-pointer transition-all duration-300 hover:shadow-lg",
            showAnswer ? "bg-secondary text-secondary-foreground" : "bg-card"
        )}
        onClick={toggle}
      >
        <CardContent className="text-center p-6 select-none">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-wider opacity-70">
                {showAnswer ? "Shortcut Keys" : "Action"}
            </h3>
            <p className="text-3xl font-bold break-words max-w-[300px]">
                {showAnswer ? shortcut.keys : shortcut.action}
            </p>
            <p className="mt-8 text-xs opacity-50">Click card to flip</p>
        </CardContent>
      </Card>

      <div className="flex justify-between w-full">
        <Button onClick={onPrev} disabled={!onPrev} variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
        </Button>
        <Button onClick={onNext} disabled={!onNext} variant="default" className="w-32">
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
