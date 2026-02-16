import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WebSocketProvider } from './context/WebSocketContext';
import Layout from './components/Layout';
import Timeline from './components/Timeline';
import Profile from './components/Profile';
import NotificationList from './components/NotificationList';

function App() {
  return (
    <WebSocketProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Timeline />} />
            <Route path="profile/:userId" element={<Profile />} />
            <Route path="notifications" element={<NotificationList />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WebSocketProvider>
  );
}

export default App;
