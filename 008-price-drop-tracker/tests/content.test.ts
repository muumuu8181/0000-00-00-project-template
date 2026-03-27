import { describe, it, expect, vi, beforeEach } from 'vitest';
import { init } from '../src/content/index';

// Mock chrome.runtime.sendMessage
const sendMessageMock = vi.fn();
global.chrome = {
  runtime: {
    sendMessage: sendMessageMock,
    lastError: undefined,
  },
} as any;

// Mock Chart.js
vi.mock('chart.js/auto', () => ({
  default: vi.fn().mockImplementation(() => ({
     destroy: vi.fn(),
     update: vi.fn(),
  })),
}));

describe('Content Script', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.clearAllMocks();
    sendMessageMock.mockReset();
    // Default implementation
    sendMessageMock.mockImplementation((_msg, cb) => {
        if (cb) cb(undefined);
    });
  });

  it('should inject "Track Price" button if product not tracked', async () => {
    document.body.innerHTML = `
      <script type="application/ld+json">
      {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": "Test Product",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "USD",
          "price": "100"
        }
      }
      </script>
    `;
    document.title = "Test Product";

    sendMessageMock.mockImplementation((msg, cb) => {
        if (msg.type === 'GET_PRODUCT') cb(undefined);
    });

    await init();

    const btn = document.getElementById('price-tracker-fab');
    expect(btn).not.toBeNull();
    expect(btn?.innerText).toContain('Track Price');
  });

  it('should inject "Price History" button if product is tracked', async () => {
    document.body.innerHTML = `
      <script type="application/ld+json">
      {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": "Test Product",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "USD",
          "price": "100"
        }
      }
      </script>
    `;

    const product = { id: '123', url: 'http://localhost:3000/', title: 'Test', currentPrice: 100, currency: 'USD', history: [] };
    sendMessageMock.mockImplementation((msg, cb) => {
        if (msg.type === 'GET_PRODUCT') cb(product);
    });

    await init();

    const btn = document.getElementById('price-tracker-fab');
    expect(btn).not.toBeNull();
    expect(btn?.innerText).toContain('Price History');
  });

  it('should send UPDATE_PRICE message if price changed', async () => {
    document.body.innerHTML = `
      <script type="application/ld+json">
      {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": "Test Product",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "USD",
          "price": "150"
        }
      }
      </script>
    `;

    const product = { id: '123', url: 'http://localhost:3000/', title: 'Test', currentPrice: 100, currency: 'USD', history: [] };
    sendMessageMock.mockImplementation((msg, cb) => {
        if (msg.type === 'GET_PRODUCT') cb(product);
        if (msg.type === 'UPDATE_PRICE') cb({ success: true });
    });

    await init();

    expect(sendMessageMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'UPDATE_PRICE', id: '123', price: 150 }),
        expect.any(Function)
    );
  });
});
