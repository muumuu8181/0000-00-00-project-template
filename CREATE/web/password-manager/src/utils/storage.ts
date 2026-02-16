
// Storage Utilities using IndexedDB

const DB_NAME = 'PasswordManagerDB';
const DB_VERSION = 1;
const STORE_CONFIG = 'config';
const STORE_VAULT = 'vault';

export interface VaultItem {
  id?: number;
  url: string;
  username: string;
  encryptedPassword: {
    ciphertext: ArrayBuffer;
    iv: Uint8Array;
    salt: Uint8Array;
  };
  createdAt: number;
  updatedAt: number;
}

export interface ConfigItem {
  key: string;
  value: any;
}

// Helper to open DB
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      reject('Database error: ' + (event.target as IDBOpenDBRequest).error);
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_CONFIG)) {
        db.createObjectStore(STORE_CONFIG, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_VAULT)) {
        db.createObjectStore(STORE_VAULT, { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

// Generic transaction helper
async function performTransaction<T>(
  storeName: string,
  mode: IDBTransactionMode,
  callback: (store: IDBObjectStore) => IDBRequest<T> | void
): Promise<T> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);

    let request: IDBRequest<T> | void;
    try {
        request = callback(store);
    } catch (e) {
        reject(e);
        return;
    }

    transaction.oncomplete = () => {
      resolve(request ? request.result : undefined as any);
    };

    transaction.onerror = () => {
      reject(transaction.error);
    };
  });
}

// --- Config Methods ---

export async function saveConfig(key: string, value: any): Promise<void> {
  await performTransaction(STORE_CONFIG, 'readwrite', (store) => {
    store.put({ key, value });
  });
}

export async function getConfig(key: string): Promise<any> {
  const result = await performTransaction(STORE_CONFIG, 'readonly', (store) => {
    return store.get(key);
  });
  return result ? (result as ConfigItem).value : null;
}

// --- Vault Methods ---

export async function addVaultItem(item: Omit<VaultItem, 'id'>): Promise<number> {
  return performTransaction(STORE_VAULT, 'readwrite', (store) => {
    return store.add(item);
  });
}

export async function updateVaultItem(item: VaultItem): Promise<void> {
  await performTransaction(STORE_VAULT, 'readwrite', (store) => {
    store.put(item);
  });
}

export async function deleteVaultItem(id: number): Promise<void> {
  await performTransaction(STORE_VAULT, 'readwrite', (store) => {
    store.delete(id);
  });
}

export async function getAllVaultItems(): Promise<VaultItem[]> {
  return performTransaction(STORE_VAULT, 'readonly', (store) => {
    return store.getAll();
  });
}

export async function clearVault(): Promise<void> {
    await performTransaction(STORE_VAULT, 'readwrite', (store) => {
        store.clear();
    });
}
