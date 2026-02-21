import { describe, it, expect } from 'vitest';
import { addToHistory, toggleFavoriteInHistory, removeColorFromHistory } from '../src/utils/historyLogic';
import { ColorHistoryItem } from '../src/types';
import { ColorInfo } from '../src/utils/color';

describe('History Logic', () => {
  const mockColor: ColorInfo = {
    hex: '#ff0000',
    rgb: 'rgb(255, 0, 0)',
    hsl: 'hsl(0, 100%, 50%)',
    tailwind: 'bg-[#ff0000]',
    name: 'red',
    isDark: false,
  };

  it('addToHistory should add a new color', () => {
    const history: ColorHistoryItem[] = [];
    const newHistory = addToHistory(history, mockColor);
    expect(newHistory.length).toBe(1);
    expect(newHistory[0].hex).toBe('#ff0000');
    expect(newHistory[0].isFavorite).toBe(false);
  });

  it('addToHistory should move existing color to top and update timestamp', () => {
    let history: ColorHistoryItem[] = [];
    history = addToHistory(history, mockColor);
    const firstTimestamp = history[0].timestamp;

    // Simulate some time passing or another color
    const otherColor = { ...mockColor, hex: '#00ff00' };
    history = addToHistory(history, otherColor);
    expect(history[0].hex).toBe('#00ff00');
    expect(history[1].hex).toBe('#ff0000');

    // Add red again
    history = addToHistory(history, mockColor);
    expect(history[0].hex).toBe('#ff0000');
    expect(history.length).toBe(2);
    expect(history[0].timestamp).toBeGreaterThanOrEqual(firstTimestamp);
  });

  it('toggleFavoriteInHistory should toggle favorite status', () => {
    let history: ColorHistoryItem[] = [];
    history = addToHistory(history, mockColor);
    const id = history[0].id;

    history = toggleFavoriteInHistory(history, id);
    expect(history[0].isFavorite).toBe(true);

    history = toggleFavoriteInHistory(history, id);
    expect(history[0].isFavorite).toBe(false);
  });

  it('removeColorFromHistory should remove color by id', () => {
    let history: ColorHistoryItem[] = [];
    history = addToHistory(history, mockColor);
    const id = history[0].id;

    history = removeColorFromHistory(history, id);
    expect(history.length).toBe(0);
  });
});
