import { format, subDays, parseISO, isSameDay } from 'date-fns';
import { Log } from './db';

export const calculateStreak = (habitId: number, allLogs: Log[] | undefined) => {
  if (!allLogs) return 0;

  // Filter logs for this habit and sort by date descending
  const habitLogs = allLogs
    .filter(l => l.habitId === habitId && l.status === 'completed')
    .map(l => l.date)
    .sort()
    .reverse();

  if (habitLogs.length === 0) return 0;

  let streak = 0;
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const yesterdayStr = format(subDays(new Date(), 1), 'yyyy-MM-dd');

  // Check if the streak is active (completed today or yesterday)
  // If not completed today, we check yesterday.
  // If not completed yesterday, streak is broken (0), UNLESS we completed today.

  // Actually, simpler logic:
  // Iterate backwards from today.
  // If today is done, streak++. Check yesterday.
  // If today is NOT done, check yesterday. If yesterday is done, streak++. Check day before.
  // If neither today nor yesterday is done, streak is 0.

  let currentCheckDate = new Date();
  const todayDone = habitLogs.includes(todayStr);

  if (todayDone) {
      streak++;
      currentCheckDate = subDays(currentCheckDate, 1);
  } else {
      // Check yesterday
      if (!habitLogs.includes(yesterdayStr)) {
          return 0;
      }
      // Yesterday is done, so we start counting from yesterday
      currentCheckDate = subDays(currentCheckDate, 1);
  }

  while (true) {
      const dateStr = format(currentCheckDate, 'yyyy-MM-dd');
      if (habitLogs.includes(dateStr)) {
          streak++;
          currentCheckDate = subDays(currentCheckDate, 1);
      } else {
          break;
      }
  }

  return streak;
};

export const isCompletedToday = (habitId: number, allLogs: Log[] | undefined) => {
    if (!allLogs) return false;
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    return allLogs.some(l => l.habitId === habitId && l.date === todayStr && l.status === 'completed');
};
