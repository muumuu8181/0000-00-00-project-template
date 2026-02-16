import React, { useState } from 'react';

interface Holding {
  symbol: string;
  quantity: number;
  avgPrice: number;
}

const Portfolio: React.FC = () => {
  const [holdings, setHoldings] = useState<Holding[]>([
    { symbol: 'AAPL', quantity: 10, avgPrice: 145.00 },
    { symbol: 'MSFT', quantity: 5, avgPrice: 290.00 }
  ]);
  const [newSymbol, setNewSymbol] = useState('');
  const [newQuantity, setNewQuantity] = useState(0);
  const [newPrice, setNewPrice] = useState(0);

  const addHolding = () => {
    if (newSymbol && newQuantity > 0 && newPrice > 0) {
      setHoldings([...holdings, { symbol: newSymbol.toUpperCase(), quantity: newQuantity, avgPrice: newPrice }]);
      setNewSymbol('');
      setNewQuantity(0);
      setNewPrice(0);
    }
  };

  const removeHolding = (symbol: string) => {
    setHoldings(holdings.filter(h => h.symbol !== symbol));
  };

  return (
    <div className="portfolio-container">
      <h3>Portfolio Management</h3>
      <div className="portfolio-add-form">
        <input type="text" placeholder="Symbol" value={newSymbol} onChange={e => setNewSymbol(e.target.value)} />
        <input type="number" placeholder="Quantity" value={newQuantity} onChange={e => setNewQuantity(Number(e.target.value))} />
        <input type="number" placeholder="Avg Price" value={newPrice} onChange={e => setNewPrice(Number(e.target.value))} />
        <button onClick={addHolding}>Add</button>
      </div>
      <ul className="portfolio-list">
        {holdings.map(h => (
          <li key={h.symbol}>
            <span>{h.symbol}</span>
            <span>Qty: {h.quantity}</span>
            <span>Avg: ${h.avgPrice}</span>
            <button onClick={() => removeHolding(h.symbol)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Portfolio;
