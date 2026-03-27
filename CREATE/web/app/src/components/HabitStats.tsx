import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useHabits } from '../hooks/useHabits';
import { differenceInDays, parseISO } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const HabitStats: React.FC = () => {
  const { habits, logs } = useHabits();

  if (!habits || !logs) return <div>Loading stats...</div>;

  if (habits.length === 0) return null;

  // Calculate completion rate per habit
  const data = {
    labels: habits.map(h => h.name),
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: habits.map(habit => {
          const habitLogs = logs.filter(l => l.habitId === habit.id && l.status === 'completed');
          const createdDate = new Date(habit.createdAt);
          const today = new Date();
          const daysSinceCreation = Math.max(1, differenceInDays(today, createdDate) + 1);

          return Math.round((habitLogs.length / daysSinceCreation) * 100);
        }),
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        borderColor: 'rgb(53, 162, 235)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Habit Consistency',
      },
    },
    scales: {
        y: {
            beginAtZero: true,
            max: 100
        }
    }
  };

  return (
    <div className="habit-stats" style={{ marginTop: '30px', padding: '20px', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <Bar options={options} data={data} />
    </div>
  );
};
