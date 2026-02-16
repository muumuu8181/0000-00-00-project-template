import Dexie, { Table } from 'dexie';

export interface Habit {
  id?: number;
  name: string;
  goal: string;
  frequency: 'daily' | 'weekly';
  reminderTime: string; // "HH:mm"
  createdAt: Date;
}

export interface Log {
  id?: number;
  habitId: number;
  date: string; // "YYYY-MM-DD"
  status: 'completed' | 'skipped';
}

export class HabitTrackerDB extends Dexie {
  habits!: Table<Habit>;
  logs!: Table<Log>;

  constructor() {
    super('HabitTrackerDB');
    this.version(1).stores({
      habits: '++id, name, frequency, createdAt',
      logs: '++id, habitId, date, [habitId+date]' // Compound index for efficient lookup
    });
  }
}

export const db = new HabitTrackerDB();
