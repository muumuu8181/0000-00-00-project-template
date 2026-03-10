import { openDB, DBSchema } from 'idb';
import { ScanResult } from '../types';

interface ScannerDB extends DBSchema {
  scans: {
    key: number;
    value: ScanResult;
    indexes: { 'by-timestamp': number };
  };
}

const DB_NAME = 'barcode-scanner-db';
const DB_VERSION = 1;

export async function initDB() {
  const db = await openDB<ScannerDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('scans')) {
        const store = db.createObjectStore('scans', {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('by-timestamp', 'timestamp');
      }
    },
  });
  return db;
}

export async function addScan(scan: Omit<ScanResult, 'id'>) {
  const db = await initDB();
  return db.add('scans', scan);
}

export async function getHistory(): Promise<ScanResult[]> {
  const db = await initDB();
  // Return in descending order (newest first)
  const tx = db.transaction('scans', 'readonly');
  const index = tx.store.index('by-timestamp');
  let cursor = await index.openCursor(null, 'prev');
  const results: ScanResult[] = [];
  while (cursor) {
    results.push(cursor.value);
    cursor = await cursor.continue();
  }
  return results;
}

export async function deleteScan(id: number) {
  const db = await initDB();
  return db.delete('scans', id);
}

export async function clearHistory() {
  const db = await initDB();
  return db.clear('scans');
}
