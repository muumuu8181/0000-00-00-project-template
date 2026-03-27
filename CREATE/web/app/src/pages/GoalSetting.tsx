import React, { useState } from 'react';
import { useFitnessData } from '../hooks/useFitnessData';

const GoalSetting = () => {
  const { goals, updateGoals } = useFitnessData();
  const [formData, setFormData] = useState(goals);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateGoals({
        dailySteps: Number(formData.dailySteps),
        dailyCalories: Number(formData.dailyCalories)
    });
    alert('Goals updated!');
  };

  return (
    <div className="card">
        <h2 style={{marginTop: 0}}>Set Goals</h2>
        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label>Daily Steps Goal</label>
                <input type="number" className="form-control" value={formData.dailySteps} onChange={e => setFormData({...formData, dailySteps: Number(e.target.value)})} required min="1000" />
            </div>
            <div className="form-group">
                <label>Daily Calories Goal</label>
                <input type="number" className="form-control" value={formData.dailyCalories} onChange={e => setFormData({...formData, dailyCalories: Number(e.target.value)})} required min="100" />
            </div>
            <button type="submit" className="btn" style={{width: '100%'}}>Save Goals</button>
        </form>
    </div>
  );
};
export default GoalSetting;