import React from 'react';
import Navigation from './Navigation';
import { Outlet } from 'react-router-dom';

const Layout: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8f9fa' }}>
      <header style={{ background: '#007bff', color: 'white', padding: '15px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 100 }}>
        <h1 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>Fitness Tracker</h1>
      </header>
      <main style={{ flex: 1, padding: '15px', paddingBottom: '80px', maxWidth: '600px', margin: '0 auto', width: '100%' }}>
        <Outlet />
      </main>
      <Navigation />
    </div>
  );
};

export default Layout;