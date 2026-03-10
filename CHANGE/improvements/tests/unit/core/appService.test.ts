import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as appService from '@core/usecases/appService';
import * as WeightService from '@core/domain/weight';
import * as SleepService from '@core/domain/sleep';
import * as TodoService from '@core/domain/todo';
import { WeightFormData } from '@core/types/app';

// Mock domain services
vi.mock('@core/domain/weight');
vi.mock('@core/domain/sleep');
vi.mock('@core/domain/todo');

describe('App Service', () => {
  // Mock localStorage
  const mockStorage = new Map<string, string>();
  const localStorageMock = {
    getItem: vi.fn((key: string) => mockStorage.get(key) || null),
    setItem: vi.fn((key: string, value: string) => mockStorage.set(key, value)),
    removeItem: vi.fn((key: string) => mockStorage.delete(key)),
    clear: vi.fn(() => mockStorage.clear())
  };

  beforeEach(() => {
    mockStorage.clear();
    vi.clearAllMocks();
    Object.defineProperty(global, 'localStorage', { value: localStorageMock });

    // Default mocks for stats (since they are called in generateInsights)
    vi.mocked(WeightService.calculateWeightStats).mockReturnValue({
      weightChange: 0,
      bmiCategory: 'normal',
      currentWeight: 70,
      previousWeight: 70,
      averageWeekly: 70,
      averageMonthly: 70
    });
    vi.mocked(SleepService.calculateSleepStats).mockReturnValue({
      averageSleepDuration: 480,
      averageSleepQuality: 3,
      sleepConsistency: 80,
      weeklyTrend: 'stable',
      averageBedTime: '23:00',
      averageWakeTime: '07:00'
    });
    vi.mocked(TodoService.calculateTodoStats).mockReturnValue({
      completionRate: 60,
      overdueTodos: 0,
      productivityScore: 70,
      totalTodos: 10,
      completedTodos: 6,
      pendingTodos: 4,
      averageCompletionTime: 2
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('createWeightRecord', () => {
    const formData: WeightFormData = {
      value: 70,
      unit: 'kg',
      measuredAt: new Date(),
    };

    it('should create weight record successfully', async () => {
      const mockRecord = {
        id: 'weight_1',
        userId: 'default_user',
        weight: { value: 70, unit: 'kg' },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      vi.mocked(WeightService.createWeightRecord).mockReturnValue(mockRecord as any);

      const result = await appService.createWeightRecord(formData);

      expect(result.success).toBe(true);
      expect(result.data).toBe(mockRecord);
      expect(result.message).toBe('体重記録を保存しました');

      // Check loading state was set
      // Since appService uses localStorage for state, we can check calls to setItem
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'integrated_life_app_state',
        expect.stringContaining('"isLoading":true')
      );

      // Final state should have isLoading: false
      const lastCall = localStorageMock.setItem.mock.calls.filter(call => call[0] === 'integrated_life_app_state').pop();
      expect(lastCall).toBeDefined();
      expect(lastCall![1]).toContain('"isLoading":false');
    });

    it('should handle errors when creating weight record', async () => {
      vi.mocked(WeightService.createWeightRecord).mockImplementation(() => {
        throw new Error('Database error');
      });

      const result = await appService.createWeightRecord(formData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Database error');

      // Check error state was set
      const lastCall = localStorageMock.setItem.mock.calls.filter(call => call[0] === 'integrated_life_app_state').pop();
      expect(lastCall).toBeDefined();
      expect(lastCall![1]).toContain('"error":"Database error"');
      expect(lastCall![1]).toContain('"isLoading":false');
    });
  });

  describe('getDashboardData', () => {
    it('should retrieve dashboard data successfully', async () => {
      vi.mocked(WeightService.calculateWeightStats).mockReturnValue({ currentWeight: 75 } as any);
      vi.mocked(SleepService.calculateSleepStats).mockReturnValue({ averageSleepDuration: 420 } as any);
      vi.mocked(TodoService.calculateTodoStats).mockReturnValue({ totalTodos: 5 } as any);

      const result = await appService.getDashboardData();

      expect(result.success).toBe(true);
      expect(result.data.weightStats.currentWeight).toBe(75);
      expect(result.data.sleepStats.averageSleepDuration).toBe(420);
      expect(result.data.todoStats.totalTodos).toBe(5);
    });

    it('should handle errors in getDashboardData', async () => {
      vi.mocked(WeightService.calculateWeightStats).mockImplementation(() => {
        throw new Error('Stats error');
      });
      // Note: getWeightStats catches error internally, but getDashboardData relies on Promise.all
      // If getWeightStats catches error, it returns success: false.
      // But getDashboardData doesn't check success flag of individual calls?
      // Wait, let's check existing implementation of getDashboardData
      /*
        const [weightStatsResult, sleepStatsResult, todoStatsResult] = await Promise.all([...]);
        const dashboardData = {
          weightStats: weightStatsResult.data,
          ...
        };
      */
      // If getWeightStats returns success: false, data is empty object.
      // So getDashboardData succeeds but with partial data.

      // To test getDashboardData failure, we need something inside getDashboardData to throw,
      // or one of the calls to throw without being caught.
      // But getWeightStats catches everything.

      // However, getRecentActivities or getActiveInsights inside getDashboardData might fail if localStorage fails?
      // Or we can mock Promise.all to fail? No that's native.

      // The only way getDashboardData fails is if something unexpected happens.
      // For the purpose of testing the wrapper refactoring, we can mock one of the service calls to throw if we modify the service calls.

      // But currently getWeightStats catches errors.

      // Let's test partial failure then.

      const result = await appService.getDashboardData();
      expect(result.success).toBe(true);
      // weightStats should be empty object because we mocked it to throw above?
      // Wait, getWeightStats calls WeightService.calculateWeightStats.
      // If that throws, getWeightStats returns { success: false, data: {} }.
      // So result.data.weightStats should be {}.

      expect(result.data.weightStats).toEqual({});
    });
  });
});
