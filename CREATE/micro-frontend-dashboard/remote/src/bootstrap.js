import React from 'react';
import { createRoot } from 'react-dom/client';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import Widget from './Widget';

// Standalone Store for Remote Dev
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    theme: 'light',
    user: 'Remote Dev User',
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    updateUser: (state, action) => {
      state.user = action.payload;
    },
  },
});

const store = configureStore({
  reducer: {
    dashboard: dashboardSlice.reducer,
  },
});

const container = document.getElementById('root');
const root = createRoot(container);
root.render(
  <Provider store={store}>
    <div style={{ padding: '2rem' }}>
      <h1>Standalone Remote Development</h1>
      <p>This is the remote app running independently.</p>
      <Widget />
    </div>
  </Provider>
);
