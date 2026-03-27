import { useLiveQuery } from 'dexie-react-hooks';
import { db, Habit, Log } from '../db';
import { format, subDays } from 'date-fns';

export const useHabits = () => {
  const habits = useLiveQuery(() => db.habits.toArray());
  const logs = useLiveQuery(() => db.logs.toArray());

  const addHabit = async (habit: Omit<Habit, 'id' | 'createdAt'>) => {
    await db.habits.add({
      ...habit,
      createdAt: new Date(),
    });
  };

  const deleteHabit = async (id: number) => {
    await db.transaction('rw', db.habits, db.logs, async () => {
      await db.logs.where({ habitId: id }).delete();
      await db.habits.delete(id);
    });
  };

  const toggleLog = async (habitId: number, date: string) => {
    const existingLog = await db.logs.where({ habitId, date }).first();
    if (existingLog) {
      await db.logs.delete(existingLog.id!);
    } else {
      await db.logs.add({
        habitId,
        date,
        status: 'completed',
      });
    }
  };

  const getStreak = async (habitId: number) => {
    // Basic streak calculation
    // This might be better calculated in the component or a separate utility to avoid async in render
    // For now, we return a function or calculate it from the live `logs`
    return 0;
  };

  // Calculate streaks synchronously from the loaded logs
  const calculateStreak = (habitId: number, allLogs: Log[]) => {
    if (!allLogs) return 0;
    const habitLogs = allLogs.filter(l => l.habitId === habitId && l.status === 'completed').map(l => l.date).sort().reverse();
    if (habitLogs.length === 0) return 0;

    let streak = 0;
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

    // Check if done today or yesterday to start streak
    let currentDate = today;
    if (!habitLogs.includes(today)) {
        if (habitLogs.includes(yesterday)) {
            currentDate = yesterday;
        } else {
            return 0;
        }
    }

    // Iterate backwards
    while (habitLogs.includes(currentDate)) {
        streak++;
        currentDate = format(subDays(new Date(currentDate), 1), 'yyyy-MM-dd');
    }
    return streak;
  };

  return {
    habits,
    logs,
    addHabit,
    deleteHabit,
    toggleLog,
    calculateStreak
  };
};
