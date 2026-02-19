import { USER_ID } from '../constants';
import * as WeightService from '../domain/weight';
import { ApiResponse, WeightFormData, WeightRecord, WeightStats } from '../types/app';
import { logActivity } from './activityService';
import { generateWeightInsights } from './insightService';
import { setLoadingState, setErrorState } from './appStateService';

// ===== 体重管理サービス =====

/**
 * 体重記録を作成
 */
export async function createWeightRecord(formData: WeightFormData): Promise<ApiResponse<WeightRecord>> {
  try {
    setLoadingState(true);

    const record = WeightService.createWeightRecord(USER_ID, formData);

    logActivity('weight', '体重記録を追加', {
      weight: record.weight.value,
      unit: record.weight.unit
    });

    // インサイト生成
    generateWeightInsights();

    setLoadingState(false);

    return {
      success: true,
      data: record,
      message: '体重記録を保存しました',
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : '体重記録の作成に失敗しました';
    setErrorState(errorMessage);

    return {
      success: false,
      data: {} as WeightRecord,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}

/**
 * 体重記録一覧を取得
 */
export async function getWeightRecords(page: number = 1, pageSize: number = 50): Promise<ApiResponse<{
  records: WeightRecord[];
  totalCount: number;
  hasMore: boolean;
}>> {
  try {
    setLoadingState(true);

    const result = WeightService.getWeightRecords(USER_ID, page, pageSize);

    setLoadingState(false);

    return {
      success: true,
      data: result,
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : '体重記録の取得に失敗しました';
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
 * 体重統計を取得
 */
export async function getWeightStats(): Promise<ApiResponse<WeightStats>> {
  try {
    const stats = WeightService.calculateWeightStats(USER_ID);

    return {
      success: true,
      data: stats,
      timestamp: new Date()
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '体重統計の取得に失敗しました';

    return {
      success: false,
      data: {} as WeightStats,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}
