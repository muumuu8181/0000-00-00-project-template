import React, { useState } from 'react';
import { useFitnessData } from '../hooks/useFitnessData';

const ExerciseLog = () => {
  const { addExercise } = useFitnessData();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'Running',
    duration: 30,
    calories: 300,
    note: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExercise({
      ...formData,
      duration: Number(formData.duration),
      calories: Number(formData.calories)
    });
    alert('Exercise saved!');
    setFormData({ ...formData, note: '' }); // Reset note
  };

  return (
    <div className="card">
      <h2 style={{marginTop: 0}}>Log Exercise</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Date</label>
          <input type="date" className="form-control" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
        </div>
        <div className="form-group">
          <label>Type</label>
          <select className="form-control" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
            <option>Running</option>
            <option>Walking</option>
            <option>Cycling</option>
            <option>Swimming</option>
            <option>Gym</option>
            <option>Yoga</option>
            <option>Other</option>
          </select>
        </div>
        <div className="form-group">
          <label>Duration (minutes)</label>
          <input type="number" className="form-control" value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} min="1" required />
        </div>
        <div className="form-group">
          <label>Calories</label>
          <input type="number" className="form-control" value={formData.calories} onChange={e => setFormData({...formData, calories: Number(e.target.value)})} min="1" required />
        </div>
        <div className="form-group">
          <label>Note</label>
          <textarea className="form-control" value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} rows={3} />
        </div>
        <button type="submit" className="btn" style={{width: '100%'}}>Save Exercise</button>
      </form>
    </div>
  );
};

export default ExerciseLog;