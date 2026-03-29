import { USER_ID } from '../constants';
import * as SleepService from '../domain/sleep';
import { ApiResponse, SleepFormData, SleepRecord, SleepStats } from '../types/app';
import { logActivity } from './activityService';
import { generateSleepInsights } from './insightService';
import { setLoadingState, setErrorState } from './appStateService';

// ===== 睡眠管理サービス =====

/**
 * 睡眠記録を作成
 */
export async function createSleepRecord(formData: SleepFormData): Promise<ApiResponse<SleepRecord>> {
  try {
    setLoadingState(true);

    const record = SleepService.createSleepRecord(USER_ID, formData);

    logActivity('sleep', '睡眠記録を追加', {
      sleepDuration: record.sleep.sleepDuration,
      sleepQuality: record.sleep.sleepQuality
    });

    // インサイト生成
    generateSleepInsights();

    setLoadingState(false);

    return {
      success: true,
      data: record,
      message: '睡眠記録を保存しました',
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : '睡眠記録の作成に失敗しました';
    setErrorState(errorMessage);

    return {
      success: false,
      data: {} as SleepRecord,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}

/**
 * 睡眠記録一覧を取得
 */
export async function getSleepRecords(page: number = 1, pageSize: number = 50): Promise<ApiResponse<{
  records: SleepRecord[];
  totalCount: number;
  hasMore: boolean;
}>> {
  try {
    setLoadingState(true);

    const result = SleepService.getSleepRecords(USER_ID, page, pageSize);

    setLoadingState(false);

    return {
      success: true,
      data: result,
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : '睡眠記録の取得に失敗しました';
    setErrorState(errorMessage);

    return {
      success: false,
      data: { records: [], totalCount: 0, hasMore: false },
      error: errorMessage,
      timestamp: new Date()
    };
  }
}

/**
 * 睡眠統計を取得
 */
export async function getSleepStats(): Promise<ApiResponse<SleepStats>> {
  try {
    const stats = SleepService.calculateSleepStats(USER_ID);

    return {
      success: true,
      data: stats,
      timestamp: new Date()
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '睡眠統計の取得に失敗しました';

    return {
      success: false,
      data: {} as SleepStats,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}
