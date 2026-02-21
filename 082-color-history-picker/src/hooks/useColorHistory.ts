import { useLocalStorage } from "@raycast/utils";
import { ColorItem } from "../types";
import { ColorInfo } from "../utils/color";
import {
  addToHistory,
  removeFromHistory,
  toggleFavoriteInHistory,
} from "../utils/historyLogic";

export function useColorHistory() {
  const {
    value: history,
    setValue: setHistory,
    isLoading,
  } = useLocalStorage<ColorItem[]>("color-history", []);

  const addColor = (color: ColorInfo) => {
    const currentHistory = history || [];
    const newHistory = addToHistory(currentHistory, color);
    setHistory(newHistory);
  };

  const removeColor = (id: string) => {
    const currentHistory = history || [];
    const newHistory = removeFromHistory(currentHistory, id);
    setHistory(newHistory);
  };

  const toggleFavorite = (id: string) => {
    const currentHistory = history || [];
    const newHistory = toggleFavoriteInHistory(currentHistory, id);
    setHistory(newHistory);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return {
    history: history || [],
    isLoading,
    addColor,
    removeColor,
    toggleFavorite,
    clearHistory,
  };
}
