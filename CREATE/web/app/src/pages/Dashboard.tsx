import React, { useEffect, useState } from 'react';
import { useFitnessData } from '../hooks/useFitnessData';

const Dashboard = () => {
  const { exercises, goals, todaysSteps, getDailySummary } = useFitnessData();
  const [summary, setSummary] = useState({ totalCalories: 0, totalDuration: 0, steps: 0 });

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setSummary(getDailySummary(today));
  }, [exercises, todaysSteps]); // Re-calculate when data changes

  const caloriePercentage = Math.min((summary.totalCalories / goals.dailyCalories) * 100, 100);
  const stepsPercentage = Math.min((summary.steps / goals.dailySteps) * 100, 100);

  return (
    <div className="grid gap-4">
      <div className="card">
        <h2 style={{ margin: 0, marginBottom: '16px' }}>Daily Summary</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div style={{ textAlign: 'center', padding: '16px', background: '#e7f5ff', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1971c2' }}>{summary.steps}</div>
            <div style={{ fontSize: '14px', color: '#868e96' }}>Steps</div>
            <div style={{ width: '100%', background: '#dee2e6', borderRadius: '4px', height: '8px', marginTop: '8px' }}>
              <div style={{ background: '#1971c2', height: '100%', borderRadius: '4px', width: `${stepsPercentage}%` }}></div>
            </div>
            <div style={{ fontSize: '12px', color: '#adb5bd', marginTop: '4px' }}>Goal: {goals.dailySteps}</div>
          </div>
          <div style={{ textAlign: 'center', padding: '16px', background: '#fff4e6', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fd7e14' }}>{summary.totalCalories}</div>
            <div style={{ fontSize: '14px', color: '#868e96' }}>Calories</div>
             <div style={{ width: '100%', background: '#dee2e6', borderRadius: '4px', height: '8px', marginTop: '8px' }}>
              <div style={{ background: '#fd7e14', height: '100%', borderRadius: '4px', width: `${caloriePercentage}%` }}></div>
            </div>
             <div style={{ fontSize: '12px', color: '#adb5bd', marginTop: '4px' }}>Goal: {goals.dailyCalories}</div>
          </div>
        </div>
         <div style={{ textAlign: 'center', padding: '16px', background: '#ebfbee', borderRadius: '8px', marginTop: '16px' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2f9e44' }}>{summary.totalDuration} <span style={{fontSize: '14px', fontWeight: 'normal'}}>min</span></div>
            <div style={{ fontSize: '14px', color: '#868e96' }}>Active Minutes</div>
          </div>
      </div>

      <div className="card">
          <h3 style={{marginTop: 0}}>Quick Actions</h3>
          <div style={{display: 'flex', gap: '10px'}}>
              <a href="/log" className="btn" style={{flex: 1, textAlign: 'center'}}>Log Activity</a>
              <a href="/device" className="btn" style={{flex: 1, textAlign: 'center', background: '#6610f2'}}>Connect Device</a>
          </div>
      </div>
    </div>
  );
};

export default Dashboard;