import React, { useState, useEffect } from 'react';
import { mockWebSocketService, StockData } from '../services/mockWebSocket';

interface Alert {
  symbol: string;
  price: number;
  condition: 'above' | 'below';
}

const Alerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [symbol, setSymbol] = useState('');
  const [price, setPrice] = useState(0);
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [triggeredAlerts, setTriggeredAlerts] = useState<string[]>([]);

  useEffect(() => {
    if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const unsubscribe = mockWebSocketService.subscribe((data: StockData) => {
      alerts.forEach(alert => {
        if (alert.symbol === data.symbol) {
          if ((alert.condition === 'above' && data.price > alert.price) ||
              (alert.condition === 'below' && data.price < alert.price)) {

            const message = `Alert! ${alert.symbol} is ${alert.condition} ${alert.price} (Current: ${data.price})`;

            setTriggeredAlerts(prev => {
                if (!prev.includes(message)) {
                    if (Notification.permission === 'granted') {
                         new Notification(message);
                    }
                    return [...prev, message];
                }
                return prev;
            });
          }
        }
      });
    });
    return unsubscribe;
  }, [alerts]);

  const addAlert = () => {
    if (symbol && price > 0) {
      setAlerts([...alerts, { symbol: symbol.toUpperCase(), price, condition }]);
      setSymbol('');
      setPrice(0);
    }
  };

  const removeAlert = (index: number) => {
    const newAlerts = [...alerts];
    newAlerts.splice(index, 1);
    setAlerts(newAlerts);
  };

  const clearTriggered = () => setTriggeredAlerts([]);

  return (
    <div className="alerts-container">
      <h3>Price Alerts</h3>
      <div className="alert-form">
        <input type="text" placeholder="Symbol" value={symbol} onChange={e => setSymbol(e.target.value)} />
        <select value={condition} onChange={e => setCondition(e.target.value as 'above' | 'below')}>
          <option value="above">Above</option>
          <option value="below">Below</option>
        </select>
        <input type="number" placeholder="Price" value={price} onChange={e => setPrice(Number(e.target.value))} />
        <button onClick={addAlert}>Set Alert</button>
      </div>

      <div className="active-alerts">
        <h4>Active Alerts</h4>
        <ul>
          {alerts.map((a, i) => (
            <li key={i}>
              {a.symbol} {a.condition} {a.price}
              <button onClick={() => removeAlert(i)}>x</button>
            </li>
          ))}
        </ul>
      </div>

      {triggeredAlerts.length > 0 && (
        <div className="triggered-alerts">
          <h4>Triggered Alerts</h4>
          <button onClick={clearTriggered}>Clear</button>
          <ul>
            {triggeredAlerts.map((msg, i) => (
              <li key={i} className="alert-message">{msg}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Alerts;
