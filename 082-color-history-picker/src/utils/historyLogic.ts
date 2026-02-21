import { ColorItem } from "../types";
import { ColorInfo } from "./color";
import { randomUUID } from "crypto";

export const addToHistory = (
  history: ColorItem[],
  color: ColorInfo,
): ColorItem[] => {
  const existing = history.find(
    (h) => h.hex.toLowerCase() === color.hex.toLowerCase(),
  );

  const newItem: ColorItem = {
    id: existing ? existing.id : randomUUID(),
    hex: color.hex,
    name: color.name,
    date: Date.now(),
    isFavorite: existing ? existing.isFavorite : false,
  };

  const filtered = history.filter(
    (h) => h.hex.toLowerCase() !== color.hex.toLowerCase(),
  );

  return [newItem, ...filtered];
};

export const removeFromHistory = (
  history: ColorItem[],
  id: string,
): ColorItem[] => {
  return history.filter((h) => h.id !== id);
};

export const toggleFavoriteInHistory = (
  history: ColorItem[],
  id: string,
): ColorItem[] => {
  return history.map((h) => {
    if (h.id === id) {
      return { ...h, isFavorite: !h.isFavorite };
    }
    return h;
  });
};
