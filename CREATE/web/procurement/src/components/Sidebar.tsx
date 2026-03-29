import React from 'react';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'sourcing', label: 'Sourcing', icon: '🔍' },
    { id: 'contracts', label: 'Contract Management', icon: '📝' },
    { id: 'suppliers', label: 'Supplier Lifecycle', icon: '🏢' },
    { id: 'risk', label: 'Risk Management', icon: '⚠️' },
    { id: 'spend', label: 'Spend Analysis', icon: '💰' },
    { id: 'procurement', label: 'Procurement', icon: '🛒' },
    { id: 'p2p', label: 'P2P (Purchase-to-Pay)', icon: '💸' },
    { id: 'network', label: 'Supplier Network', icon: '🌐' },
  ];

  return (
    <div style={{
      width: '250px',
      backgroundColor: '#2c3e50',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 0',
      boxShadow: '2px 0 5px rgba(0,0,0,0.1)'
    }}>
      <div style={{ padding: '0 20px 20px', borderBottom: '1px solid #34495e', marginBottom: '10px' }}>
        <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Procurement Platform</h2>
        <p style={{ fontSize: '0.8rem', color: '#bdc3c7', margin: '5px 0 0' }}>SAP Ariba-class Solution</p>
      </div>

      <nav style={{ flex: 1, overflowY: 'auto' }}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              padding: '12px 20px',
              backgroundColor: activePage === item.id ? '#34495e' : 'transparent',
              color: activePage === item.id ? '#3498db' : '#ecf0f1',
              border: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '0.9rem',
              transition: 'all 0.2s',
              borderLeft: activePage === item.id ? '4px solid #3498db' : '4px solid transparent'
            }}
          >
            <span style={{ marginRight: '10px', fontSize: '1.1rem' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: '20px', borderTop: '1px solid #34495e', fontSize: '0.8rem', color: '#7f8c8d' }}>
        v1.0.0
      </div>
    </div>
  );
};

export default Sidebar;
