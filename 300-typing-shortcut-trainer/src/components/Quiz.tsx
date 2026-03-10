"use client";
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Shortcut, ShortcutSet } from '@/lib/types';
import { updateStats } from '@/lib/storage';
import { Check, X, RotateCcw, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Quiz({ set, onExit }: { set: ShortcutSet, onExit: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [finished, setFinished] = useState(false);

  const currentShortcut = set.shortcuts[currentIndex];

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (feedback) return; // prevent double submit

    const isCorrect = answer.trim().toLowerCase() === currentShortcut.keys.toLowerCase();

    setFeedback(isCorrect ? 'correct' : 'incorrect');
    if (isCorrect) setScore(score + 1);

    updateStats([{ shortcutId: currentShortcut.id, correct: isCorrect }]);
  };

  const handleNext = () => {
    setFeedback(null);
    setAnswer("");
    if (currentIndex < set.shortcuts.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setAnswer("");
    setScore(0);
    setFeedback(null);
    setFinished(false);
  };

  if (finished) {
    return (
      <Card className="w-full max-w-md mx-auto text-center">
        <CardHeader>
          <div className="mx-auto bg-primary/10 p-4 rounded-full mb-4">
            <Award className="h-8 w-8 text-primary" />
          </div>
          <CardTitle>Quiz Complete!</CardTitle>
          <CardDescription>
            You scored {score} out of {set.shortcuts.length}
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex justify-center space-x-4">
          <Button onClick={handleRetry} variant="outline">
            <RotateCcw className="mr-2 h-4 w-4" />
            Retry
          </Button>
          <Button onClick={onExit}>
            Exit
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-muted-foreground">Question {currentIndex + 1} of {set.shortcuts.length}</span>
            <span className="text-sm font-medium">Score: {score}</span>
        </div>
        <CardTitle className="text-xl">
            {currentShortcut.action}
        </CardTitle>
        <CardDescription>Type the shortcut for this action.</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
                autoFocus
                placeholder="e.g. Ctrl+C"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={!!feedback}
                className={cn(
                    feedback === 'correct' && "border-green-500 ring-green-500",
                    feedback === 'incorrect' && "border-red-500 ring-red-500"
                )}
            />
            {feedback === 'incorrect' && (
                <p className="text-sm text-red-500 font-medium">
                    Correct answer: {currentShortcut.keys}
                </p>
            )}
             {feedback === 'correct' && (
                <p className="text-sm text-green-500 font-medium">
                    Correct!
                </p>
            )}
          </div>
        </form>
      </CardContent>

      <CardFooter>
        {!feedback ? (
             <Button onClick={() => handleSubmit()} className="w-full" disabled={!answer}>
                Submit
             </Button>
        ) : (
            <Button onClick={handleNext} className="w-full" variant={feedback === 'correct' ? 'default' : 'secondary'}>
                {currentIndex === set.shortcuts.length - 1 ? "Finish" : "Next Question"}
                {feedback === 'correct' ? <Check className="ml-2 h-4 w-4" /> : <X className="ml-2 h-4 w-4" />}
            </Button>
        )}
      </CardFooter>
    </Card>
  );
}
