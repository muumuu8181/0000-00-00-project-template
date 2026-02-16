import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { FitnessProvider } from './hooks/useFitnessData';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ExerciseLog from './pages/ExerciseLog';
import GoalSetting from './pages/GoalSetting';
import Stats from './pages/Stats';
import DeviceConnect from './pages/DeviceConnect';

function App() {
  return (
    <FitnessProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="log" element={<ExerciseLog />} />
            <Route path="goals" element={<GoalSetting />} />
            <Route path="stats" element={<Stats />} />
            <Route path="device" element={<DeviceConnect />} />
          </Route>
        </Routes>
      </HashRouter>
    </FitnessProvider>
  );
}

export default App;