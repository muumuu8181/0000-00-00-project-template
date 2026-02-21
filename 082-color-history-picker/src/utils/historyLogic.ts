import { ColorHistoryItem } from "../types";
import { ColorInfo } from "./color";

export function addToHistory(
  history: ColorHistoryItem[],
  color: ColorInfo,
): ColorHistoryItem[] {
  const existingIndex = history.findIndex((item) => item.hex === color.hex);

  if (existingIndex !== -1) {
    const existing = history[existingIndex];
    // Create new array with existing item moved to top
    const newHistory = [
      { ...existing, timestamp: Date.now() },
      ...history.slice(0, existingIndex),
      ...history.slice(existingIndex + 1),
    ];
    return newHistory;
  } else {
    const newItem: ColorHistoryItem = {
      ...color,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      isFavorite: false,
    };
    return [newItem, ...history];
  }
}

export function toggleFavoriteInHistory(
  history: ColorHistoryItem[],
  id: string,
): ColorHistoryItem[] {
  return history.map((item) =>
    item.id === id ? { ...item, isFavorite: !item.isFavorite } : item,
  );
}

export function removeColorFromHistory(
  history: ColorHistoryItem[],
  id: string,
): ColorHistoryItem[] {
  return history.filter((item) => item.id !== id);
}

export function clearHistory(): ColorHistoryItem[] {
  return [];
}
