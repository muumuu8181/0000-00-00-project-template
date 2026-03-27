import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as db from '../src/storage/db';
import { openDB } from 'idb';
import { Product } from '../src/types';

vi.mock('idb', () => ({
  openDB: vi.fn(),
}));

describe('Database Logic', () => {
  const mockDB = {
    put: vi.fn(),
    get: vi.fn(),
    getAll: vi.fn(),
    delete: vi.fn(),
    getFromIndex: vi.fn(),
    objectStoreNames: {
      contains: vi.fn(),
    },
    createObjectStore: vi.fn().mockReturnValue({
      createIndex: vi.fn(),
    }),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (openDB as any).mockResolvedValue(mockDB);
    // Reset the internal dbPromise in db.ts by reloading the module?
    // It's hard to reset module state in Vitest without isolation.
    // However, since `openDB` is mocked, calls to `initDB` will await the mock.
  });

  it('addProduct should put product into store', async () => {
    const product = { id: '1', url: 'http://test.com', title: 'Test', currentPrice: 10, currency: 'USD', history: [], lastChecked: 0 };
    await db.addProduct(product);
    expect(mockDB.put).toHaveBeenCalledWith('products', product);
  });

  it('getProduct should get product from store', async () => {
    const product = { id: '1', url: 'http://test.com', title: 'Test', currentPrice: 10, currency: 'USD', history: [], lastChecked: 0 };
    mockDB.get.mockResolvedValue(product);
    const result = await db.getProduct('1');
    expect(mockDB.get).toHaveBeenCalledWith('products', '1');
    expect(result).toEqual(product);
  });

  it('updatePrice should update price and history', async () => {
    const product: Product = {
        id: '1',
        url: 'http://test.com',
        title: 'Test',
        currentPrice: 10,
        currency: 'USD',
        history: [],
        lastChecked: 0
    };
    mockDB.get.mockResolvedValue(product);

    await db.updatePrice('1', 20, 'USD');

    expect(product.currentPrice).toBe(20);
    expect(product.history.length).toBe(1);
    expect(product.history[0].price).toBe(20);
    expect(mockDB.put).toHaveBeenCalledWith('products', product);
  });
});
