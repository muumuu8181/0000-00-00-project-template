import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as dbLib from '@email-client/lib/db';

// Mock the dependencies BEFORE importing the module under test
vi.mock('@email-client/lib/db', () => ({
  getDB: vi.fn(),
  initDB: vi.fn(),
}));

// Import after mocking
import { sendEmail, fetchEmails } from '@email-client/services/mailService';

describe('mailService', () => {
  let mockDB: any;
  let mockIndex: any;

  beforeAll(() => {
    // Mock IDBKeyRange globally for jsdom
    global.IDBKeyRange = {
      only: (val: any) => val,
      bound: (lower: any, upper: any) => ({ lower, upper }),
      lowerBound: (lower: any) => ({ lower }),
      upperBound: (upper: any) => ({ upper }),
    } as any;
  });

  beforeEach(() => {
    mockIndex = {
      getAll: vi.fn().mockResolvedValue([]),
    };

    mockDB = {
      transaction: vi.fn(() => ({
        store: {
          index: vi.fn(() => mockIndex),
        },
      })),
      add: vi.fn(),
      put: vi.fn(),
      get: vi.fn(),
      delete: vi.fn(),
      getAll: vi.fn().mockResolvedValue([]),
    };
    (dbLib.getDB as any).mockResolvedValue(mockDB);
  });

  it('fetchEmails should query the database for the correct folder', async () => {
    await fetchEmails('inbox');
    expect(dbLib.getDB).toHaveBeenCalled();
    expect(mockDB.transaction).toHaveBeenCalledWith('emails', 'readonly');
    expect(mockIndex.getAll).toHaveBeenCalled();
  });

  it('sendEmail should add email to "sent" folder', async () => {
    const email = { to: 'recipient@example.com', subject: 'Test', body: 'Body content' };
    await sendEmail(email);
    expect(mockDB.add).toHaveBeenCalledWith('emails', expect.objectContaining({
      folderId: 'sent',
      to: 'recipient@example.com',
      subject: 'Test'
    }));
  });
});
