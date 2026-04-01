import { openDB, DBSchema, IDBPDatabase } from 'idb';

export interface Email {
  id?: number;
  folderId: string;
  from: string;
  to: string;
  subject: string;
  body: string; // HTML or Text
  date: number;
  read: boolean;
  attachments?: Attachment[];
  encrypted?: boolean;
}

export interface Attachment {
  name: string;
  type: string;
  content: string; // Base64
}

export interface Folder {
  id: string;
  name: string;
  type: 'system' | 'user';
}

export interface Settings {
  key: string;
  value: any;
}

interface EmailDB extends DBSchema {
  emails: {
    key: number;
    value: Email;
    indexes: { 'by-folder': string; 'by-date': number };
  };
  folders: {
    key: string;
    value: Folder;
  };
  settings: {
    key: string;
    value: Settings;
  };
}

const DB_NAME = 'email-client-db';
const DB_VERSION = 1;

export const initDB = async (): Promise<IDBPDatabase<EmailDB>> => {
  const db = await openDB<EmailDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Emails Store
      const emailStore = db.createObjectStore('emails', {
        keyPath: 'id',
        autoIncrement: true,
      });
      emailStore.createIndex('by-folder', 'folderId');
      emailStore.createIndex('by-date', 'date');

      // Folders Store
      const folderStore = db.createObjectStore('folders', {
        keyPath: 'id',
      });

      // Settings Store
      db.createObjectStore('settings', {
        keyPath: 'key',
      });
    },
  });

  // Seed default folders if empty
  const folderCount = await db.count('folders');
  if (folderCount === 0) {
    await db.put('folders', { id: 'inbox', name: '受信トレイ', type: 'system' });
    await db.put('folders', { id: 'sent', name: '送信済み', type: 'system' });
    await db.put('folders', { id: 'drafts', name: '下書き', type: 'system' });
    await db.put('folders', { id: 'trash', name: 'ゴミ箱', type: 'system' });
  }

  return db;
};

export const getDB = async () => {
    return await openDB<EmailDB>(DB_NAME, DB_VERSION);
}
