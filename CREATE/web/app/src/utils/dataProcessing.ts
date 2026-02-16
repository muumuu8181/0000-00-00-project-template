import { StepRecord } from '../types';

export interface DailyStepData {
  date: string;
  steps: number;
}

export interface WeeklyStepData {
  weekLabel: string;
  steps: number;
  startDate: string;
}

export const processDailyData = (records: StepRecord[]): DailyStepData[] => {
  const dailyMap = new Map<string, number>();

  records.forEach((record) => {
    const date = record.date;
    const current = dailyMap.get(date) || 0;
    // Ensure steps is a number
    const steps = typeof record.steps === 'string' ? parseInt(record.steps, 10) : record.steps;
    dailyMap.set(date, current + (isNaN(steps) ? 0 : steps));
  });

  return Array.from(dailyMap.entries())
    .map(([date, steps]) => ({ date, steps }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

export const getWeeklyData = (dailyData: DailyStepData[]): WeeklyStepData[] => {
  const weeklyMap = new Map<string, { steps: number; startDate: string }>();

  dailyData.forEach((day) => {
    const date = new Date(day.date);
    // Get start of the week (Sunday)
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    const weekKey = startOfWeek.toISOString().split('T')[0];

    const current = weeklyMap.get(weekKey) || { steps: 0, startDate: weekKey };
    weeklyMap.set(weekKey, {
      steps: current.steps + day.steps,
      startDate: weekKey,
    });
  });

  return Array.from(weeklyMap.entries())
    .map(([weekKey, data]) => {
        const start = new Date(data.startDate);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        return {
            weekLabel: `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`,
            steps: data.steps,
            startDate: data.startDate
        };
    })
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
};
