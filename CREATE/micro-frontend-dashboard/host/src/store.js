import { configureStore, createSlice } from '@reduxjs/toolkit';

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    theme: 'light',
    user: 'Demo User',
    widgets: [],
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

export const { toggleTheme, updateUser } = dashboardSlice.actions;

export const store = configureStore({
  reducer: {
    dashboard: dashboardSlice.reducer,
  },
});
