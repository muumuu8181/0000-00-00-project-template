import { ActivityRecord } from '../types/app';
import { ACTIVITY_STORAGE_KEY } from '../constants';

// ===== アクティビティログ =====

/**
 * アクティビティを記録
 */
export function logActivity(type: 'weight' | 'sleep' | 'todo', action: string, data: any): void {
  try {
    const activities = getStoredActivities();

    const newActivity: ActivityRecord = {
      id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      action,
      timestamp: new Date(),
      data
    };

    activities.unshift(newActivity);

    // 最新100件のみ保持
    const trimmedActivities = activities.slice(0, 100);

    localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(trimmedActivities));
  } catch (error) {
    console.error('Error logging activity:', error);
  }
}

/**
 * 最近のアクティビティを取得
 */
export function getRecentActivities(limit: number = 10): ActivityRecord[] {
  try {
    const activities = getStoredActivities();
    return activities.slice(0, limit);
  } catch (error) {
    console.error('Error getting recent activities:', error);
    return [];
  }
}

/**
 * 保存されたアクティビティを取得
 */
export function getStoredActivities(): ActivityRecord[] {
  try {
    const stored = localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (!stored) return [];

    const activities = JSON.parse(stored);
    return activities.map((activity: any) => ({
      ...activity,
      timestamp: new Date(activity.timestamp)
    }));
  } catch (error) {
    console.error('Error loading activities:', error);
    return [];
  }
}
