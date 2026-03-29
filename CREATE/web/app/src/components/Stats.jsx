import React, { useState, useEffect } from 'react';
import { database } from '../firebase';
import { ref, onValue } from 'firebase/database';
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Stats = ({ user }) => {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        setLoading(false);
        return;
    }

    const sessionsRef = ref(database, `users/${user.uid}/sessions`);
    const unsubscribe = onValue(sessionsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Process data
        const sessions = Object.values(data);
        const dailyCounts = {};

        // Generate last 7 days labels
        const today = new Date();
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            last7Days.push(dateStr);
            dailyCounts[dateStr] = 0;
        }

        sessions.forEach(session => {
            if (!session.completedAt) return;
            const dateStr = new Date(session.completedAt).toISOString().split('T')[0];
            if (dailyCounts[dateStr] !== undefined) {
                dailyCounts[dateStr] += 1; // Count sessions
            }
        });

        setChartData({
          labels: last7Days,
          datasets: [
            {
              label: '完了したポモドーロ',
              data: last7Days.map(date => dailyCounts[date]),
              backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
          ],
        });
      } else {
         // Even if no data, show empty chart for the week
         const today = new Date();
         const last7Days = [];
         for (let i = 6; i >= 0; i--) {
             const d = new Date(today);
             d.setDate(d.getDate() - i);
             const dateStr = d.toISOString().split('T')[0];
             last7Days.push(dateStr);
         }
         setChartData({
             labels: last7Days,
             datasets: [{
                 label: '完了したポモドーロ',
                 data: new Array(7).fill(0),
                 backgroundColor: 'rgba(255, 99, 132, 0.5)',
             }]
         });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (!user) return <p>統計を見るにはログインしてください。</p>;
  if (loading) return <p>統計を読み込み中...</p>;

  return (
    <div className="stats-container" style={{ margin: '20px 0', padding: '15px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#fff' }}>
      <h3>週間アクティビティ</h3>
      <Bar options={{ responsive: true }} data={chartData} />
    </div>
  );
};

export default Stats;
