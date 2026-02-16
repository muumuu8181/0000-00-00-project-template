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
import { useFitnessData } from '../hooks/useFitnessData';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Stats = () => {
  const { exercises } = useFitnessData();

  const labels = [];
  const dataCalories = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    labels.push(dateStr.slice(5)); // MM-DD

    const dayCalories = exercises
        .filter(ex => ex.date === dateStr)
        .reduce((sum, ex) => sum + ex.calories, 0);
    dataCalories.push(dayCalories);
  }

  const data = {
    labels,
    datasets: [
      {
        label: 'Calories Burned',
        data: dataCalories,
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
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
        text: 'Weekly Calorie Burn',
      },
    },
  };

  return (
    <div className="card">
        <h2 style={{marginTop: 0}}>Statistics</h2>
        <Bar options={options} data={data} />
    </div>
  );
};

export default Stats;