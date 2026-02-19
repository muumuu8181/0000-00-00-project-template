import { ApiResponse, DashboardData } from '../types/app';
import { getWeightStats } from './weightAppService';
import { getSleepStats } from './sleepAppService';
import { getTodoStats } from './todoAppService';
import { getRecentActivities } from './activityService';
import { getActiveInsights } from './insightService';
import { setLoadingState, setErrorState } from './appStateService';

// ===== ダッシュボードサービス =====

/**
 * ダッシュボードデータを取得
 */
export async function getDashboardData(): Promise<ApiResponse<DashboardData>> {
  try {
    setLoadingState(true);

    // 各統計データを並行取得
    const [weightStatsResult, sleepStatsResult, todoStatsResult] = await Promise.all([
      getWeightStats(),
      getSleepStats(),
      getTodoStats()
    ]);

    const recentActivities = getRecentActivities(10);
    const insights = getActiveInsights();

    const dashboardData: DashboardData = {
      weightStats: weightStatsResult.data,
      sleepStats: sleepStatsResult.data,
      todoStats: todoStatsResult.data,
      recentActivities,
      insights
    };

    setLoadingState(false);

    return {
      success: true,
      data: dashboardData,
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : 'ダッシュボードデータの取得に失敗しました';
    setErrorState(errorMessage);

    return {
      success: false,
      data: {} as DashboardData,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}
