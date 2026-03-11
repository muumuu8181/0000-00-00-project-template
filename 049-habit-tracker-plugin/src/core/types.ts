export type ISODate = string; // YYYY-MM-DD

export interface HabitEntry {
  date: ISODate;
  completed: boolean;
}

export interface StreakResult {
  currentStreak: number;
  maxStreak: number;
  totalCompletions: number;
  startDate: ISODate | null;
  endDate: ISODate | null;
}
