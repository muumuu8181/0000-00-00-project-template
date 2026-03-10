import { DashboardData } from './types';

export const getDashboardData = async (): Promise<DashboardData> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    velocity: [
      { sprint: 'Sprint 1', velocity: 20, commitment: 25 },
      { sprint: 'Sprint 2', velocity: 22, commitment: 25 },
      { sprint: 'Sprint 3', velocity: 28, commitment: 30 },
      { sprint: 'Sprint 4', velocity: 25, commitment: 30 },
      { sprint: 'Sprint 5', velocity: 30, commitment: 30 },
      { sprint: 'Sprint 6', velocity: 32, commitment: 35 },
    ],
    prMetrics: [
      { date: '2023-10-01', averageTurnaroundTime: 24 },
      { date: '2023-10-08', averageTurnaroundTime: 20 },
      { date: '2023-10-15', averageTurnaroundTime: 18 },
      { date: '2023-10-22', averageTurnaroundTime: 22 },
      { date: '2023-10-29', averageTurnaroundTime: 16 },
      { date: '2023-11-05', averageTurnaroundTime: 14 },
    ],
    deployments: [
      { week: 'Week 40', count: 2 },
      { week: 'Week 41', count: 3 },
      { week: 'Week 42', count: 5 },
      { week: 'Week 43', count: 4 },
      { week: 'Week 44', count: 6 },
      { week: 'Week 45', count: 5 },
    ],
    contributions: [
      { author: 'Alice', commits: 120, prsReviewed: 15, prsOpened: 10 },
      { author: 'Bob', commits: 95, prsReviewed: 20, prsOpened: 8 },
      { author: 'Charlie', commits: 110, prsReviewed: 12, prsOpened: 12 },
      { author: 'Diana', commits: 80, prsReviewed: 25, prsOpened: 5 },
    ],
  };
};
