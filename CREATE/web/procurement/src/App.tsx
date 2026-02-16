import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Sourcing from './pages/Sourcing';
import Contracts from './pages/Contracts';
import Suppliers from './pages/Suppliers';
import Risk from './pages/Risk';
import Spend from './pages/Spend';
import Procurement from './pages/Procurement';
import P2P from './pages/P2P';
import Network from './pages/Network';

const App = () => {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />;
      case 'sourcing': return <Sourcing />;
      case 'contracts': return <Contracts />;
      case 'suppliers': return <Suppliers />;
      case 'risk': return <Risk />;
      case 'spend': return <Spend />;
      case 'procurement': return <Procurement />;
      case 'p2p': return <P2P />;
      case 'network': return <Network />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div style={{ flex: 1, padding: '20px', overflowY: 'auto', backgroundColor: '#f4f6f8' }}>
        {renderPage()}
      </div>
    </div>
  );
};

export default App;
