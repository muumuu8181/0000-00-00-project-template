import { InsightRecord } from '../types/app';
import { INSIGHTS_STORAGE_KEY, USER_ID } from '../constants';
import * as WeightService from '../domain/weight';
import * as SleepService from '../domain/sleep';
import * as TodoService from '../domain/todo';

// ===== インサイト生成 =====

/**
 * 体重関連のインサイトを生成
 */
export function generateWeightInsights(): void {
  try {
    const stats = WeightService.calculateWeightStats(USER_ID);
    const insights: InsightRecord[] = [];

    // 体重変化の傾向
    if (Math.abs(stats.weightChange) > 1) {
      const type = stats.weightChange > 0 ? 'warning' : 'tip';
      const message = stats.weightChange > 0
        ? `体重が${stats.weightChange}kg増加しています。食生活を見直してみましょう。`
        : `体重が${Math.abs(stats.weightChange)}kg減少しています。順調に目標に近づいています！`;

      insights.push(createInsight(type, '体重変化', message, 'weight', 'medium'));
    }

    // BMIによるアドバイス
    if (stats.bmiCategory === 'overweight') {
      insights.push(createInsight('warning', 'BMI警告', '適正体重を上回っています。運動量を増やすことをお勧めします。', 'weight', 'high'));
    } else if (stats.bmiCategory === 'underweight') {
      insights.push(createInsight('warning', 'BMI警告', '適正体重を下回っています。栄養バランスの良い食事を心がけましょう。', 'weight', 'high'));
    }

    saveInsights(insights);
  } catch (error) {
    console.error('Error generating weight insights:', error);
  }
}

/**
 * 睡眠関連のインサイトを生成
 */
export function generateSleepInsights(): void {
  try {
    const stats = SleepService.calculateSleepStats(USER_ID);
    const insights: InsightRecord[] = [];

    // 睡眠時間のアドバイス
    const sleepHours = stats.averageSleepDuration / 60;
    if (sleepHours < 6) {
      insights.push(createInsight('warning', '睡眠不足', '平均睡眠時間が不足しています。7-9時間の睡眠を目指しましょう。', 'sleep', 'high'));
    } else if (sleepHours > 9) {
      insights.push(createInsight('tip', '睡眠過多', '睡眠時間が長すぎる可能性があります。睡眠の質を見直してみましょう。', 'sleep', 'medium'));
    }

    // 睡眠の質のアドバイス
    if (stats.averageSleepQuality < 3) {
      insights.push(createInsight('warning', '睡眠の質', '睡眠の質が低下しています。就寝前のリラックス時間を設けることをお勧めします。', 'sleep', 'medium'));
    }

    // 睡眠の一貫性
    if (stats.sleepConsistency < 70) {
      insights.push(createInsight('tip', '睡眠リズム', '睡眠時間が不規則です。毎日同じ時間に就寝・起床することを心がけましょう。', 'sleep', 'medium'));
    }

    saveInsights(insights);
  } catch (error) {
    console.error('Error generating sleep insights:', error);
  }
}

/**
 * Todo関連のインサイトを生成
 */
export function generateTodoInsights(): void {
  try {
    const stats = TodoService.calculateTodoStats();
    const insights: InsightRecord[] = [];

    // 完了率のアドバイス
    if (stats.completionRate < 50) {
      insights.push(createInsight('warning', 'タスク完了率', '完了率が低下しています。タスクの優先順位を見直してみましょう。', 'todo', 'medium'));
    } else if (stats.completionRate > 80) {
      insights.push(createInsight('achievement', '高い生産性', '素晴らしい完了率です！この調子で頑張りましょう。', 'todo', 'low'));
    }

    // 期限切れのアドバイス
    if (stats.overdueTodos > 0) {
      insights.push(createInsight('warning', '期限切れタスク', `${stats.overdueTodos}個のタスクが期限切れです。優先的に対応しましょう。`, 'todo', 'high'));
    }

    // 生産性スコア
    if (stats.productivityScore > 80) {
      insights.push(createInsight('achievement', '高い生産性', '生産性スコアが高いです！効率的にタスクをこなせています。', 'todo', 'low'));
    }

    saveInsights(insights);
  } catch (error) {
    console.error('Error generating todo insights:', error);
  }
}

/**
 * インサイトを作成
 */
function createInsight(
  type: 'tip' | 'warning' | 'achievement' | 'trend',
  title: string,
  message: string,
  category: 'weight' | 'sleep' | 'todo' | 'general',
  priority: 'low' | 'medium' | 'high'
): InsightRecord {
  return {
    id: `insight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    title,
    message,
    category,
    priority,
    createdAt: new Date(),
    isRead: false
  };
}

/**
 * インサイトを保存
 */
function saveInsights(newInsights: InsightRecord[]): void {
  try {
    const existingInsights = getStoredInsights();
    const allInsights = [...newInsights, ...existingInsights];

    // 最新50件のみ保持、同じメッセージの重複を削除
    const uniqueInsights = allInsights
      .filter((insight, index, array) =>
        array.findIndex(i => i.message === insight.message) === index
      )
      .slice(0, 50);

    localStorage.setItem(INSIGHTS_STORAGE_KEY, JSON.stringify(uniqueInsights));
  } catch (error) {
    console.error('Error saving insights:', error);
  }
}

/**
 * アクティブなインサイトを取得
 */
export function getActiveInsights(): InsightRecord[] {
  try {
    const insights = getStoredInsights();
    return insights.filter(insight => !insight.isRead).slice(0, 10);
  } catch (error) {
    console.error('Error getting active insights:', error);
    return [];
  }
}

/**
 * 保存されたインサイトを取得
 */
export function getStoredInsights(): InsightRecord[] {
  try {
    const stored = localStorage.getItem(INSIGHTS_STORAGE_KEY);
    if (!stored) return [];

    const insights = JSON.parse(stored);
    return insights.map((insight: any) => ({
      ...insight,
      createdAt: new Date(insight.createdAt)
    }));
  } catch (error) {
    console.error('Error loading insights:', error);
    return [];
  }
}

/**
 * インサイトを既読にする
 */
export function markInsightAsRead(insightId: string): boolean {
  try {
    const insights = getStoredInsights();
    const insightIndex = insights.findIndex(insight => insight.id === insightId);

    if (insightIndex === -1) return false;

    insights[insightIndex].isRead = true;
    localStorage.setItem(INSIGHTS_STORAGE_KEY, JSON.stringify(insights));

    return true;
  } catch (error) {
    console.error('Error marking insight as read:', error);
    return false;
  }
}
