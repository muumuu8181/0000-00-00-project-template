import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const container = document.getElementById('habit-tracker-root');

if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
  console.error('Failed to find the root element for Habit Tracker');
}
