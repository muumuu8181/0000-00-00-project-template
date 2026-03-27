import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Task } from '../types';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

interface StatsProps {
  tasks: Task[];
}

const Stats: React.FC<StatsProps> = ({ tasks }) => {
  const completed = tasks.filter(t => t.completed).length;
  const active = tasks.length - completed;

  const priorityData = {
    high: tasks.filter(t => t.priority === 'high' && !t.completed).length,
    medium: tasks.filter(t => t.priority === 'medium' && !t.completed).length,
    low: tasks.filter(t => t.priority === 'low' && !t.completed).length,
  };

  const completionData = {
    labels: ['Completed', 'Active'],
    datasets: [
      {
        data: [completed, active],
        backgroundColor: ['#10b981', '#3b82f6'],
        borderWidth: 0,
      },
    ],
  };

  const priorityChartData = {
    labels: ['High', 'Medium', 'Low'],
    datasets: [
      {
        label: 'Active Tasks by Priority',
        data: [priorityData.high, priorityData.medium, priorityData.low],
        backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
      },
    ],
  };

  return (
    <div className="stats-container" style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: '20px' }}>Statistics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{tasks.length}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#10b981' }}>{completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#3b82f6' }}>{active}</div>
          <div className="stat-label">Active</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div className="card">
          <h3 style={{ marginBottom: '16px', textAlign: 'center' }}>Completion Rate</h3>
          <div style={{ height: '250px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={completionData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '16px', textAlign: 'center' }}>Priority Distribution (Active)</h3>
          <div style={{ height: '250px' }}>
            <Bar
              data={priorityChartData}
              options={{
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
