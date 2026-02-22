import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { GameMode } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateWPM(totalChars: number, timeSeconds: number): number {
  if (timeSeconds === 0) return 0;
  // Standard WPM calculation: (Characters / 5) / Time (minutes)
  const words = totalChars / 5;
  const minutes = timeSeconds / 60;
  return Math.round(words / minutes);
}

export function calculateAccuracy(total: number, errors: number): number {
  if (total === 0) return 100;
  return Math.max(0, Math.round(((total - errors) / total) * 100));
}

const QUOTES = [
  "The quick brown fox jumps over the lazy dog.",
  "To be or not to be, that is the question.",
  "All that glitters is not gold.",
  "A journey of a thousand miles begins with a single step.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
];

const CODE_SNIPPETS = [
  "const [state, setState] = useState(0);",
  "function add(a: number, b: number): number { return a + b; }",
  "import { useEffect } from 'react';",
  "console.log('Hello World');",
  "if (x > 10) { return true; } else { return false; }",
];

export function generateText(mode: GameMode, customText?: string): string {
  if (mode === 'custom' && customText) {
    return customText;
  }

  if (mode === 'code') {
    return CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
  }

  // Default to quotes
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}
