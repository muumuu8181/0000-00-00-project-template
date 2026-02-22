import { useState, useEffect, useCallback, useRef } from 'react';
import { GameMode, KeyStats, Stats, TypingState } from '@/lib/types';
import { generateText, calculateWPM, calculateAccuracy } from '@/lib/utils';

export function useTypingGame(initialMode: GameMode = 'quotes') {
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [text, setText] = useState<string>('');
  const [userInput, setUserInput] = useState<string>('');
  const [status, setStatus] = useState<TypingState>('idle');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  const [errors, setErrors] = useState<number>(0);
  const [keyStats, setKeyStats] = useState<KeyStats>({});

  const resetGame = useCallback((newMode?: GameMode, customText?: string) => {
    const m = newMode || mode;
    setMode(m);
    setText(generateText(m, customText));
    setUserInput('');
    setStatus('idle');
    setStartTime(null);
    setTimeElapsed(0);
    setErrors(0);
    // We don't reset keyStats to keep history across games if desired,
    // but usually per-session is better. Let's keep it per-session (don't reset here? or do?).
    // Requirements say "per-key error heatmap". Usually implies accumulated stats.
    // I'll keep keyStats across resets for the current session.
  }, [mode]);

  // Initialize text on mount
  useEffect(() => {
    resetGame(mode);
  }, [mode, resetGame]);

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === 'running') {
      interval = setInterval(() => {
        const now = Date.now();
        const start = startTime || now;
        setTimeElapsed((now - start) / 1000);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [status, startTime]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement> | KeyboardEvent) => {
    if (status === 'finished') return;

    // Prevent default scrolling for Space
    if (e.key === ' ') {
      // e.preventDefault(); // Might interfere with input value if we used a real input.
    }

    // Start game on first key
    if (status === 'idle' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      setStatus('running');
      setStartTime(Date.now());
    }
  }, [status]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (status === 'finished') return;

    const newValue = e.target.value;

    // Calculate errors and heatmap update based on the *difference*
    // This is tricky with just onChange.
    // Let's assume standard typing: appending chars.

    if (newValue.length > userInput.length) {
      // Character added
      const charAdded = newValue.slice(-1);
      const index = newValue.length - 1;
      const expectedChar = text[index];

      if (expectedChar !== charAdded) {
        setErrors(prev => prev + 1);

        // Update heatmap for the *expected* key (the one missed)
        if (expectedChar) {
            setKeyStats(prev => ({
                ...prev,
                [expectedChar.toLowerCase()]: (prev[expectedChar.toLowerCase()] || 0) + 1
            }));
        }
      }
    }

    setUserInput(newValue);

    // Check for completion
    if (newValue.length === text.length) {
      setStatus('finished');
    }
  }, [status, userInput, text]);

  const stats: Stats = {
    wpm: calculateWPM(userInput.length, timeElapsed),
    accuracy: calculateAccuracy(userInput.length, errors),
    timeElapsed,
    errors,
    totalChars: userInput.length
  };

  return {
    mode,
    setMode,
    text,
    userInput,
    status,
    stats,
    keyStats,
    resetGame,
    handleKeyDown,
    handleInputChange
  };
}
