import React from 'react';
import { HabitList } from './components/HabitList';
import { HabitForm } from './components/HabitForm';
import { HabitStats } from './components/HabitStats';
import { useHabits } from './hooks/useHabits';
import { useNotifications } from './hooks/useNotifications';

const App = () => {
  const { habits } = useHabits();
  useNotifications(habits);

  return (
    <div className="habit-tracker-app">
      <header style={{ marginBottom: '20px', borderBottom: '2px solid #007bff', paddingBottom: '10px' }}>
        <h2 style={{ margin: 0, color: '#007bff' }}>📅 Habit Tracker</h2>
        <p style={{ margin: '5px 0 0', color: '#666' }}>Build better habits, one day at a time.</p>
      </header>

      <main>
        <HabitForm />

        <section style={{ marginBottom: '30px' }}>
          <h3 style={{ borderLeft: '4px solid #28a745', paddingLeft: '10px' }}>My Habits</h3>
          <HabitList />
        </section>

        <section>
          <h3 style={{ borderLeft: '4px solid #17a2b8', paddingLeft: '10px' }}>Progress & Stats</h3>
          <HabitStats />
        </section>
      </main>

      <footer style={{ marginTop: '40px', textAlign: 'center', color: '#999', fontSize: '0.9em' }}>
        <p>Habit Tracker v1.0 &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
};

export default App;
