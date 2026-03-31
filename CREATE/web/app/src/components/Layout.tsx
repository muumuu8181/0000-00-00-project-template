import React from 'react';
import { Link, Outlet } from 'react-router-dom';

const Layout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <nav style={{ width: '200px', borderRight: '1px solid #ccc', padding: '1rem' }}>
        <h2>SNS App</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ marginBottom: '10px' }}><Link to="/" style={{ textDecoration: 'none', color: '#333', fontSize: '18px' }}>🏠 Home</Link></li>
          <li style={{ marginBottom: '10px' }}><Link to="/profile/me" style={{ textDecoration: 'none', color: '#333', fontSize: '18px' }}>👤 Profile</Link></li>
          <li style={{ marginBottom: '10px' }}><Link to="/notifications" style={{ textDecoration: 'none', color: '#333', fontSize: '18px' }}>🔔 Notifications</Link></li>
        </ul>
      </nav>
      <main style={{ flex: 1, padding: '1rem', maxWidth: '800px', margin: '0 auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
