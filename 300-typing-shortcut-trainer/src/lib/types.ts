export type Platform = 'vscode' | 'vim' | 'emacs' | 'custom';

export interface Shortcut {
  id: string;
  action: string;
  keys: string; // Representation like "Ctrl+C" or ":w"
  description?: string;
}

export interface ShortcutSet {
  id: string;
  name: string;
  platform: Platform;
  shortcuts: Shortcut[];
  description?: string;
}

export interface QuizResult {
  id: string;
  setId: string;
  timestamp: number;
  score: number;
  total: number;
  incorrectShortcutIds: string[];
}

export interface ShortcutStats {
  shortcutId: string;
  attempts: number;
  correct: number;
  incorrect: number;
}
