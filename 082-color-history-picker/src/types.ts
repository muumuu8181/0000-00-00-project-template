import { ColorInfo } from "./utils/color";

export interface ColorHistoryItem extends ColorInfo {
  id: string;
  timestamp: number;
  isFavorite: boolean;
}
