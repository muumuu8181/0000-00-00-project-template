import React, { useMemo, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  InteractionItem
} from 'chart.js';
import { Bar, getElementAtEvent } from 'react-chartjs-2';
import { DailyStepData, getWeeklyData } from '../utils/dataProcessing';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface WeeklyBarChartProps {
  data: DailyStepData[];
  onWeekSelect: (startDate: string | null) => void;
}

export const WeeklyBarChart: React.FC<WeeklyBarChartProps> = ({ data, onWeekSelect }) => {
  const chartRef = useRef<any>(null);

  const weeklyData = useMemo(() => getWeeklyData(data), [data]);

  const chartData = {
    labels: weeklyData.map(w => w.weekLabel),
    datasets: [
      {
        label: 'Weekly Steps',
        data: weeklyData.map(w => w.steps),
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Weekly Steps (Click to filter)',
      },
      tooltip: {
        callbacks: {
          afterLabel: (context) => {
            const index = context.dataIndex;
            return `Start Date: ${weeklyData[index].startDate}`;
          }
        }
      }
    },
    onClick: (event) => {
      if (!chartRef.current) return;

      const elements = getElementAtEvent(chartRef.current, event);
      if (elements.length > 0) {
        const index = elements[0].index;
        const selectedWeek = weeklyData[index];
        onWeekSelect(selectedWeek.startDate);
      } else {
        // Deselect if clicking outside bars? Maybe not for now.
        // onWeekSelect(null);
      }
    }
  };

  return <Bar ref={chartRef} options={options} data={chartData} />;
};
