export type GameMode = 'quotes' | 'code' | 'custom';

export interface Stats {
  wpm: number;
  accuracy: number;
  timeElapsed: number; // in seconds
  errors: number;
  totalChars: number;
}

export interface KeyStats {
  [key: string]: number; // key char -> error count
}

export interface LeaderboardEntry {
  id: string;
  wpm: number;
  accuracy: number;
  mode: GameMode;
  date: string; // ISO string
}

export type TypingState = 'idle' | 'running' | 'finished';
