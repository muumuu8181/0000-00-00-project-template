import React from 'react';
import { useHabits } from '../hooks/useHabits';
import { HabitItem } from './HabitItem';
import { format } from 'date-fns';

export const HabitList: React.FC = () => {
  const { habits, logs, toggleLog, deleteHabit } = useHabits();

  if (!habits) return <div>Loading habits...</div>;

  const handleToggle = (habitId: number) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    toggleLog(habitId, today);
  };

  const handleDelete = (habitId: number) => {
    if (window.confirm('Are you sure you want to delete this habit?')) {
      deleteHabit(habitId);
    }
  };

  return (
    <div className="habit-list">
      {habits.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
          No habits yet. Add one to get started!
        </p>
      ) : (
        habits.map(habit => (
          <HabitItem
            key={habit.id}
            habit={habit}
            logs={logs}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))
      )}
    </div>
  );
};
