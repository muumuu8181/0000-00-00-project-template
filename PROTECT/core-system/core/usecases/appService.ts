// Universal App Template のアプリケーションサービス

// ドメインサービスのインポート
import * as WeightService from '../domain/weight';
import * as SleepService from '../domain/sleep';
import * as TodoService from '../domain/todo';

import { USER_ID, APP_STATE_STORAGE_KEY, ACTIVITY_STORAGE_KEY, INSIGHTS_STORAGE_KEY } from '../constants';
import { getStoredActivities } from './activityService';
import { getStoredInsights, markInsightAsRead } from './insightService';
import { getAppState } from './appStateService';

// Re-export services
export * from './appStateService';
export * from './weightAppService';
export * from './sleepAppService';
export * from './todoAppService';
export * from './dashboardService';

// Re-export specific functions from other services that were originally in appService
export { markInsightAsRead } from './insightService';

// ===== データエクスポート/インポート（将来実装） =====

/**
 * 全データをエクスポート
 */
export function exportAllData(): any {
  try {
    return {
      weightRecords: WeightService.getWeightRecords(USER_ID, 1, 1000),
      sleepRecords: SleepService.getSleepRecords(USER_ID, 1, 1000),
      todos: TodoService.getTodos(undefined, 1, 1000),
      activities: getStoredActivities(),
      insights: getStoredInsights(),
      appState: getAppState(),
      exportedAt: new Date()
    };
  } catch (error) {
    console.error('Error exporting data:', error);
    throw new Error('データのエクスポートに失敗しました');
  }
}

/**
 * データを一括クリア（開発用）
 */
export function clearAllData(): void {
  try {
    localStorage.removeItem('integrated_life_app_weight_records');
    localStorage.removeItem('integrated_life_app_sleep_records');
    localStorage.removeItem('integrated_life_app_todos');
    localStorage.removeItem(ACTIVITY_STORAGE_KEY);
    localStorage.removeItem(INSIGHTS_STORAGE_KEY);
    localStorage.removeItem(APP_STATE_STORAGE_KEY);
    
    console.log('All data cleared successfully');
  } catch (error) {
    console.error('Error clearing data:', error);
    throw new Error('データのクリアに失敗しました');
  }
}
