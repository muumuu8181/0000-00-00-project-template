import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { setActiveTab, markInsightAsRead } from '@core/usecases/appService';
import { AppState, InsightRecord } from '@core/types/app';

// Mock localStorage
const mockStorage = new Map<string, string>();
const localStorageMock = {
  getItem: vi.fn((key: string) => mockStorage.get(key) || null),
  setItem: vi.fn((key: string, value: string) => mockStorage.set(key, value)),
  removeItem: vi.fn((key: string) => mockStorage.delete(key)),
  clear: vi.fn(() => mockStorage.clear())
};

// Setup
beforeEach(() => {
  mockStorage.clear();
  vi.clearAllMocks();
  // Properly mock localStorage on global object
  Object.defineProperty(global, 'localStorage', {
    value: localStorageMock,
    writable: true
  });

  // Mock console.error to avoid noise in tests
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('appService', () => {
  describe('setActiveTab', () => {
    it('should update current tab and save state (Normal Case)', () => {
      // Setup initial state
      const initialState: AppState = { currentTab: 'dashboard', isLoading: false, error: null };
      mockStorage.set('integrated_life_app_state', JSON.stringify(initialState));

      const newState = setActiveTab('sleep');

      expect(newState.currentTab).toBe('sleep');
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'integrated_life_app_state',
        expect.stringContaining('"currentTab":"sleep"')
      );
    });

    it('should create default state if none exists and set tab (Boundary Case)', () => {
      // localStorage is empty
      const newState = setActiveTab('weight');

      expect(newState.currentTab).toBe('weight');
      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it('should return state even if save fails (Error Case)', () => {
      // Simulate setItem failure
      localStorageMock.setItem.mockImplementation(() => { throw new Error('Storage full'); });

      const newState = setActiveTab('todo');

      // Since saveAppState catches the error, the function should still return the new state
      expect(newState.currentTab).toBe('todo');
      expect(console.error).toHaveBeenCalledWith('Error saving app state:', expect.any(Error));
    });
  });

  describe('markInsightAsRead', () => {
    const mockInsight: InsightRecord = {
      id: 'insight_1',
      type: 'tip',
      title: 'Title',
      message: 'Message',
      category: 'general', // Explicitly cast to match type if needed, but string literal works
      priority: 'low',
      createdAt: new Date(),
      isRead: false
    };

    it('should mark an existing insight as read (Normal Case)', () => {
      mockStorage.set('integrated_life_app_insights', JSON.stringify([mockInsight]));

      const result = markInsightAsRead('insight_1');

      expect(result).toBe(true);

      const storedJson = mockStorage.get('integrated_life_app_insights');
      const stored = JSON.parse(storedJson!);
      expect(stored[0].isRead).toBe(true);
    });

    it('should return false if insight does not exist (Boundary Case)', () => {
      mockStorage.set('integrated_life_app_insights', JSON.stringify([mockInsight]));

      const result = markInsightAsRead('non_existent_id');

      expect(result).toBe(false);

      const storedJson = mockStorage.get('integrated_life_app_insights');
      const stored = JSON.parse(storedJson!);
      expect(stored[0].isRead).toBe(false); // Should remain false
    });

    it('should return false if localStorage write fails (Error Case)', () => {
      mockStorage.set('integrated_life_app_insights', JSON.stringify([mockInsight]));

      // Simulate setItem failure
      localStorageMock.setItem.mockImplementation(() => { throw new Error('Write error'); });

      const result = markInsightAsRead('insight_1');

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith('Error marking insight as read:', expect.any(Error));
    });
  });
});
