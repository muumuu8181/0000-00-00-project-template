import React, { useEffect, useState } from 'react';
import { mockWebSocketService, StockData } from '../services/mockWebSocket';

const Ticker: React.FC = () => {
  const [tickerData, setTickerData] = useState<StockData | null>(null);

  useEffect(() => {
    const unsubscribe = mockWebSocketService.subscribe((data: StockData) => {
      setTickerData(data);
    });

    mockWebSocketService.connect();

    return () => {
        unsubscribe();
        mockWebSocketService.disconnect();
    };
  }, []);

  if (!tickerData) {
    return <div className="ticker-loading">Loading market data...</div>;
  }

  const isPositive = tickerData.change >= 0;

  return (
    <div className="ticker-container">
      <h3>Real-time Ticker</h3>
      <div className="ticker-item">
        <span className="ticker-symbol">{tickerData.symbol}</span>
        <span className="ticker-price">${tickerData.price.toFixed(2)}</span>
        <span className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '+' : ''}{tickerData.change.toFixed(2)} ({isPositive ? '+' : ''}{tickerData.changePercent.toFixed(2)}%)
        </span>
      </div>
    </div>
  );
};

export default Ticker;
