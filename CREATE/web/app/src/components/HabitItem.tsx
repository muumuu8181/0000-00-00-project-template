import React from 'react';
import { Habit, Log } from '../db';
import { calculateStreak, isCompletedToday } from '../utils';
import { FaCheck, FaTrash, FaFire } from 'react-icons/fa';

interface HabitItemProps {
  habit: Habit;
  logs: Log[] | undefined;
  onToggle: (habitId: number) => void;
  onDelete: (habitId: number) => void;
}

export const HabitItem: React.FC<HabitItemProps> = ({ habit, logs, onToggle, onDelete }) => {
  const streak = calculateStreak(habit.id!, logs);
  const completed = isCompletedToday(habit.id!, logs);

  return (
    <div className="habit-item" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '15px',
      margin: '10px 0',
      background: '#fff',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      borderLeft: `5px solid ${completed ? '#28a745' : '#ccc'}`
    }}>
      <div style={{ flex: 1 }}>
        <h3 style={{ margin: '0 0 5px 0', fontSize: '1.2em' }}>{habit.name}</h3>
        <div style={{ display: 'flex', gap: '10px', fontSize: '0.9em', color: '#666' }}>
            <span>Frequency: {habit.frequency}</span>
            <span>Reminder: {habit.reminderTime || 'None'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: '5px', color: '#ff5722' }}>
            <FaFire style={{ marginRight: '5px' }} />
            <strong>{streak} Day Streak</strong>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => onToggle(habit.id!)}
          style={{
            background: completed ? '#28a745' : '#e9ecef',
            color: completed ? '#fff' : '#495057',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '1.2em',
            transition: 'all 0.2s'
          }}
          title={completed ? "Mark as incomplete" : "Mark as complete"}
        >
          <FaCheck />
        </button>

        <button
          onClick={() => onDelete(habit.id!)}
          style={{
            background: '#fff',
            color: '#dc3545',
            border: '1px solid #dc3545',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '1em',
            transition: 'all 0.2s'
          }}
          title="Delete Habit"
        >
          <FaTrash />
        </button>
      </div>
    </div>
  );
};
