import React from 'react';
import StockChart from './StockChart';
import Ticker from './Ticker';
import Portfolio from './Portfolio';
import Alerts from './Alerts';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Real-time Stock Dashboard</h1>
        <Ticker />
      </header>

      <div className="dashboard-content">
        <div className="dashboard-main">
          <StockChart />
        </div>

        <div className="dashboard-sidebar">
          <Portfolio />
          <Alerts />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
