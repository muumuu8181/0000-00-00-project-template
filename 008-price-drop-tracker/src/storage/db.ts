import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Product, PricePoint } from '../types';

interface PriceTrackerDB extends DBSchema {
  products: {
    key: string;
    value: Product;
    indexes: { 'by-url': string };
  };
}

const DB_NAME = 'price-tracker-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PriceTrackerDB>> | null = null;

export const initDB = (): Promise<IDBPDatabase<PriceTrackerDB>> => {
  if (!dbPromise) {
    dbPromise = openDB<PriceTrackerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('products')) {
          const store = db.createObjectStore('products', { keyPath: 'id' });
          store.createIndex('by-url', 'url', { unique: true });
        }
      },
    });
  }
  return dbPromise;
};

export const addProduct = async (product: Product): Promise<void> => {
  const db = await initDB();
  await db.put('products', product);
};

export const getProduct = async (id: string): Promise<Product | undefined> => {
  const db = await initDB();
  return db.get('products', id);
};

export const getProductByUrl = async (url: string): Promise<Product | undefined> => {
  const db = await initDB();
  return db.getFromIndex('products', 'by-url', url);
};

export const getAllProducts = async (): Promise<Product[]> => {
  const db = await initDB();
  return db.getAll('products');
};

export const removeProduct = async (id: string): Promise<void> => {
  const db = await initDB();
  await db.delete('products', id);
};

export const updatePrice = async (id: string, price: number, currency: string): Promise<void> => {
  const db = await initDB();
  const product = await db.get('products', id);
  if (!product) return;

  const newPoint: PricePoint = {
    price,
    currency,
    timestamp: Date.now(),
  };

  product.currentPrice = price;
  product.lastChecked = Date.now();
  product.history.push(newPoint);

  await db.put('products', product);
};
