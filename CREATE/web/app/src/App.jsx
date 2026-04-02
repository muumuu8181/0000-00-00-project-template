import React from 'react';
import CalendarView from './components/CalendarView';

function App() {
  return (
    <div className="calendar-app" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ textAlign: 'center', margin: '10px 0' }}>📅 カレンダー & 予定管理</h2>
      <CalendarView />
    </div>
  );
}

export default App;
