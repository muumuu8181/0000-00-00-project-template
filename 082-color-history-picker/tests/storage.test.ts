import { describe, it, expect } from 'vitest';
import { addToHistory, removeFromHistory, toggleFavoriteInHistory } from '../src/utils/historyLogic';
import { ColorItem } from '../src/types';
import { ColorInfo } from '../src/utils/color';

describe('History Logic', () => {
  const mockColor: ColorInfo = {
    hex: '#ff0000',
    rgb: '',
    hsl: '',
    tailwind: '',
    name: 'red',
    originalInput: 'red',
    isValid: true,
  };

  it('should add a color to empty history', () => {
    const history: ColorItem[] = [];
    const newHistory = addToHistory(history, mockColor);
    expect(newHistory).toHaveLength(1);
    expect(newHistory[0].hex).toBe('#ff0000');
  });

  it('should move existing color to top and preserve ID/Favorite', () => {
    let history: ColorItem[] = [];
    // Add first time
    history = addToHistory(history, mockColor);
    const firstId = history[0].id;

    // Toggle favorite
    history = toggleFavoriteInHistory(history, firstId);
    expect(history[0].isFavorite).toBe(true);

    // Add same color again (case insensitive check)
    const sameColor: ColorInfo = { ...mockColor, hex: '#FF0000' };
    history = addToHistory(history, sameColor);

    expect(history).toHaveLength(1);
    expect(history[0].id).toBe(firstId); // Should preserve ID
    expect(history[0].isFavorite).toBe(true); // Should preserve favorite
  });

  it('should add different colors', () => {
    let history: ColorItem[] = [];
    history = addToHistory(history, mockColor);
    const blueColor: ColorInfo = { ...mockColor, hex: '#0000ff', name: 'blue' };
    history = addToHistory(history, blueColor);

    expect(history).toHaveLength(2);
    expect(history[0].hex).toBe('#0000ff');
    expect(history[1].hex).toBe('#ff0000');
  });

  it('should remove color', () => {
    let history: ColorItem[] = [];
    history = addToHistory(history, mockColor);
    const id = history[0].id;
    history = removeFromHistory(history, id);
    expect(history).toHaveLength(0);
  });
});
