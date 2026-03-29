export interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

export class MockWebSocket {
  private url: string;
  private subscribers: ((data: StockData) => void)[] = [];
  private intervalId: number | null = null;
  private symbols: string[] = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'];
  private prices: Record<string, number> = {
    'AAPL': 150.00,
    'GOOGL': 2800.00,
    'MSFT': 300.00,
    'AMZN': 3400.00,
    'TSLA': 700.00
  };

  constructor(url: string) {
    this.url = url;
  }

  connect() {
    console.log(`Connecting to ${this.url}...`);
    this.intervalId = window.setInterval(() => {
      this.emitRandomUpdate();
    }, 1000);
  }

  disconnect() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    console.log('Disconnected');
  }

  subscribe(callback: (data: StockData) => void) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  private emitRandomUpdate() {
    const symbol = this.symbols[Math.floor(Math.random() * this.symbols.length)];
    const currentPrice = this.prices[symbol];
    const change = (Math.random() - 0.5) * 5; // Random change between -2.5 and 2.5
    const newPrice = currentPrice + change;
    this.prices[symbol] = newPrice;

    const data: StockData = {
      symbol,
      price: parseFloat(newPrice.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(((change / currentPrice) * 100).toFixed(2)),
      timestamp: Date.now()
    };

    this.subscribers.forEach(cb => cb(data));
  }
}

export const mockWebSocketService = new MockWebSocket('ws://mock-stock-feed');
