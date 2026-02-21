import { useLocalStorage } from "@raycast/utils";
import { ColorHistoryItem } from "../types";
import { ColorInfo } from "../utils/color";
import {
  addToHistory,
  toggleFavoriteInHistory,
  removeColorFromHistory,
  clearHistory,
} from "../utils/historyLogic";

export function useColorHistory() {
  const {
    value: history,
    setValue,
    isLoading,
  } = useLocalStorage<ColorHistoryItem[]>("color-history", []);

  const addColor = (color: ColorInfo) => {
    // useLocalStorage setter doesn't support functional updates, use current value
    const currentHistory = history || [];
    setValue(addToHistory(currentHistory, color));
  };

  const toggleFavorite = (id: string) => {
    const currentHistory = history || [];
    setValue(toggleFavoriteInHistory(currentHistory, id));
  };

  const removeColor = (id: string) => {
    const currentHistory = history || [];
    setValue(removeColorFromHistory(currentHistory, id));
  };

  const clearAll = () => {
    setValue(clearHistory());
  };

  return {
    history: history || [],
    isLoading,
    addColor,
    toggleFavorite,
    removeColor,
    clearAll,
  };
}
