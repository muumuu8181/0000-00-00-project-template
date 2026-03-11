import { StreakResult, ISODate } from './types';

export class StreakCalculator {
  static calculate(dates: ISODate[], today?: ISODate): StreakResult {
    if (!dates || dates.length === 0) {
      return {
        currentStreak: 0,
        maxStreak: 0,
        totalCompletions: 0,
        startDate: null,
        endDate: null,
      };
    }

    // Normalize and sort unique dates (YYYY-MM-DD)
    const uniqueDates = Array.from(new Set(dates.map(d => d.split('T')[0]))).sort();

    let maxStreak = 0;
    let currentRun = 0;
    let prevDateStr: string | null = null;

    for (const dateStr of uniqueDates) {
      if (prevDateStr) {
        const prev = new Date(prevDateStr);
        const curr = new Date(dateStr);
        const diffTime = Math.abs(curr.getTime() - prev.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          currentRun++;
        } else {
          currentRun = 1;
        }
      } else {
        currentRun = 1;
      }

      if (currentRun > maxStreak) {
        maxStreak = currentRun;
      }
      prevDateStr = dateStr;
    }

    // Calculate current streak
    let currentStreak = 0;

    if (uniqueDates.length > 0) {
        const lastCompletionStr = uniqueDates[uniqueDates.length - 1];

        let referenceDate: Date;
        if (today) {
             referenceDate = new Date(today.split('T')[0]);
        } else {
             referenceDate = new Date(lastCompletionStr); // Fallback if no today provided
        }

        // Check if the streak is active (completed today or yesterday)
        const lastCompDate = new Date(lastCompletionStr);
        const diffToLast = Math.floor((referenceDate.getTime() - lastCompDate.getTime()) / (1000 * 60 * 60 * 24));

        // If the gap is 0 (completed today) or 1 (completed yesterday), the streak is alive.
        // Otherwise it's broken (0).
        if (diffToLast <= 1 && diffToLast >= 0) {
             // Calculate backwards from the last completion date
             let streak = 0;
             const expected = new Date(lastCompletionStr);

             // Iterate backwards through sorted dates
             for (let i = uniqueDates.length - 1; i >= 0; i--) {
                 const current = new Date(uniqueDates[i]);
                 // Compare YYYY-MM-DD
                 if (current.getTime() === expected.getTime()) {
                     streak++;
                     expected.setDate(expected.getDate() - 1);
                 } else {
                     break;
                 }
             }
             currentStreak = streak;
        } else {
            currentStreak = 0;
        }
    }

    return {
      currentStreak,
      maxStreak,
      totalCompletions: uniqueDates.length,
      startDate: uniqueDates[0] || null,
      endDate: uniqueDates[uniqueDates.length - 1] || null,
    };
  }
}
