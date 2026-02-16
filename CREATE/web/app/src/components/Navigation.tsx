import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, List, Target, BarChart2, Radio } from 'lucide-react';

const Navigation = () => {
  return (
    <nav className="nav-bar" style={{ display: 'flex', justifyContent: 'space-around', padding: '10px 0', background: '#fff', position: 'fixed', bottom: 0, width: '100%', borderTop: '1px solid #dee2e6', zIndex: 1000 }}>
      <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} style={{ textDecoration: 'none', color: '#6c757d' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Home size={24} />
          <span style={{ fontSize: '10px', marginTop: '4px' }}>Home</span>
        </div>
      </NavLink>
      <NavLink to="/log" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} style={{ textDecoration: 'none', color: '#6c757d' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <List size={24} />
          <span style={{ fontSize: '10px', marginTop: '4px' }}>Log</span>
        </div>
      </NavLink>
      <NavLink to="/goals" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} style={{ textDecoration: 'none', color: '#6c757d' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Target size={24} />
          <span style={{ fontSize: '10px', marginTop: '4px' }}>Goals</span>
        </div>
      </NavLink>
      <NavLink to="/stats" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} style={{ textDecoration: 'none', color: '#6c757d' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <BarChart2 size={24} />
          <span style={{ fontSize: '10px', marginTop: '4px' }}>Stats</span>
        </div>
      </NavLink>
      <NavLink to="/device" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} style={{ textDecoration: 'none', color: '#6c757d' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Radio size={24} />
          <span style={{ fontSize: '10px', marginTop: '4px' }}>Device</span>
        </div>
      </NavLink>
    </nav>
  );
};

export default Navigation;