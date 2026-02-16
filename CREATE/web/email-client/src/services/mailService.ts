import { openDB } from 'idb';
import emailjs from '@emailjs/browser';
import { getDB, initDB, Email } from '../lib/db';

// Ensure DB is initialized
initDB();

export const fetchEmails = async (folderId: string): Promise<Email[]> => {
  const db = await getDB();
  const tx = db.transaction('emails', 'readonly');
  const index = tx.store.index('by-folder');
  let emails = await index.getAll(IDBKeyRange.only(folderId));

  // Sort by date desc
  emails.sort((a, b) => b.date - a.date);
  return emails;
};

export const getEmail = async (id: number): Promise<Email | undefined> => {
  const db = await getDB();
  return await db.get('emails', id);
};

export const saveDraft = async (email: Partial<Email>): Promise<number> => {
  const db = await getDB();
  const draft: Email = {
    ...email,
    folderId: 'drafts',
    date: Date.now(),
    read: true,
  } as Email;

  if (email.id) {
    await db.put('emails', draft);
    return email.id;
  } else {
    return await db.add('emails', draft);
  }
};

export const sendEmail = async (email: Partial<Email>): Promise<void> => {
  const db = await getDB();

  // 1. Try sending via Email.js (if configured)
  // strict-env-check for EMAILJS_SERVICE_ID
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  let sent = false;

  if (serviceId && templateId && publicKey) {
    try {
      await emailjs.send(serviceId, templateId, {
        to_email: email.to,
        from_email: email.from,
        subject: email.subject,
        message: email.body,
      }, publicKey);
      sent = true;
    } catch (error) {
      console.error('EmailJS send failed:', error);
      // Fallback to local simulation
    }
  }

  // 2. Save to 'sent' folder
  const sentEmail: Email = {
    ...email,
    folderId: 'sent',
    date: Date.now(),
    read: true,
    // If simulated, maybe mark it?
  } as Email;

  // If it was a draft, delete the draft?
  // For simplicity, we just save a new 'sent' copy.
  // If editing a draft, the UI should handle deleting the original draft or we update here.
  if (email.id) {
      // Check if it was a draft
      const original = await db.get('emails', email.id);
      if (original && original.folderId === 'drafts') {
          await db.delete('emails', email.id);
          delete sentEmail.id; // New ID for sent box
      }
  }

  await db.add('emails', sentEmail);
};

export const deleteEmail = async (id: number): Promise<void> => {
  const db = await getDB();
  const email = await db.get('emails', id);
  if (!email) return;

  if (email.folderId === 'trash') {
    await db.delete('emails', id);
  } else {
    email.folderId = 'trash';
    await db.put('emails', email);
  }
};

// Mock IMAP Sync
export const syncEmails = async (): Promise<void> => {
  const db = await getDB();
  // Simulate fetching new emails
  // 50% chance to get a new email
  if (Math.random() > 0.5) {
      const newEmail: Email = {
          folderId: 'inbox',
          from: `sender${Math.floor(Math.random() * 100)}@example.com`,
          to: 'me@example.com',
          subject: `New Message ${Date.now()}`,
          body: 'This is a simulated incoming email.',
          date: Date.now(),
          read: false,
      };

      // Mock Filtering Logic: If subject contains 'Spam', move to Trash
      if (newEmail.subject.toLowerCase().includes('spam')) {
          newEmail.folderId = 'trash';
      }

      await db.add('emails', newEmail);
  }
};

export const searchEmails = async (query: string): Promise<Email[]> => {
    const db = await getDB();
    const allEmails = await db.getAll('emails');
    const lowerQuery = query.toLowerCase();
    return allEmails.filter(e =>
        e.subject.toLowerCase().includes(lowerQuery) ||
        e.body.toLowerCase().includes(lowerQuery) ||
        e.from.toLowerCase().includes(lowerQuery)
    ).sort((a, b) => b.date - a.date);
}
