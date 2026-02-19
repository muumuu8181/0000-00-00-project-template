import { describe, it, expect, vi, afterEach } from 'vitest';
import { createUser } from '@core/usecases/userManagement';

describe('userManagement', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('createUser', () => {
    it('should create a user with valid name and email (Normal Case)', () => {
      const mockDate = new Date('2024-01-01T00:00:00Z');
      vi.useFakeTimers();
      vi.setSystemTime(mockDate);

      const user = createUser('Alice', 'alice@example.com');

      expect(user).toEqual({
        id: expect.any(String),
        name: 'Alice',
        email: 'alice@example.com',
        createdAt: mockDate
      });

      vi.useRealTimers();
    });

    it('should throw an error if name is empty (Error Case)', () => {
      expect(() => createUser('', 'alice@example.com')).toThrow('Name and email are required');
    });

    it('should throw an error if email is empty (Error Case)', () => {
      expect(() => createUser('Alice', '')).toThrow('Name and email are required');
    });

    it('should allow single character names (Boundary Case)', () => {
      // "a" is truthy, so it should pass
      const user = createUser('a', 'b');
      expect(user.name).toBe('a');
      expect(user.email).toBe('b');
    });
  });
});
