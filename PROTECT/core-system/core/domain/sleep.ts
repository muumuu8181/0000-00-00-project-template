// 睡眠管理ドメインロジック
import { Sleep, SleepRecord, SleepGoal, SleepStats, SleepFormData } from '../types/app';

// ===== 定数定義 =====
const SLEEP_STORAGE_KEY = 'integrated_life_app_sleep_records';
const SLEEP_GOALS_STORAGE_KEY = 'integrated_life_app_sleep_goals';

// ===== ユーティリティ関数 =====

/**
 * 就寝時刻と起床時刻から睡眠時間を計算します。
 * 日をまたぐ場合も考慮されます。
 *
 * @param bedTime - 就寝時刻
 * @param wakeTime - 起床時刻
 * @returns 睡眠時間（分）
 */
export function calculateSleepDuration(bedTime: Date, wakeTime: Date): number {
  let duration = wakeTime.getTime() - bedTime.getTime();
  
  // 日をまたいだ場合の調整
  if (duration < 0) {
    duration += 24 * 60 * 60 * 1000; // 24時間を加算
  }
  
  return Math.floor(duration / (1000 * 60)); // ミリ秒を分に変換
}

/**
 * 時間と分を総分数に変換します。
 *
 * @param hours - 時間
 * @param minutes - 分
 * @returns 総分数
 */
export function convertToMinutes(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}

/**
 * 総分数を「HH:mm」形式の文字列に変換します。
 *
 * @param totalMinutes - 総分数
 * @returns HH:mm形式の文字列
 */
export function formatMinutesToHoursMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Dateオブジェクトから時刻を「HH:mm」形式で取得します。
 *
 * @param date - Date オブジェクト
 * @returns HH:mm形式の文字列
 */
export function formatTimeToHHMM(date: Date): string {
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

/**
 * 睡眠の質（1-5）に対応する評価テキストを取得します。
 *
 * @param quality - 睡眠の質（1:悪い - 5:とても良い）
 * @returns 評価テキスト
 */
export function getSleepQualityText(quality: 1 | 2 | 3 | 4 | 5): string {
  const qualityTexts = {
    1: '悪い',
    2: 'やや悪い',
    3: '普通',
    4: '良い',
    5: 'とても良い'
  };
  return qualityTexts[quality];
}

/**
 * 睡眠時間の長さに基づいて評価を行います。
 *
 * @param durationMinutes - 睡眠時間（分）
 * @returns 評価 ('short': 6時間未満 | 'optimal': 6-9時間 | 'long': 9時間超)
 */
export function evaluateSleepDuration(durationMinutes: number): 'short' | 'optimal' | 'long' {
  const hours = durationMinutes / 60;
  if (hours < 6) return 'short';
  if (hours <= 9) return 'optimal';
  return 'long';
}

/**
 * 一意のIDを生成します（内部使用）。
 *
 * @returns 生成されたID文字列
 */
function generateId(): string {
  return `sleep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// ===== データ永続化関数 =====

/**
 * ローカルストレージから睡眠記録を取得します（内部使用）。
 *
 * @returns 睡眠記録の配列
 */
function getStoredSleepRecords(): SleepRecord[] {
  try {
    const stored = localStorage.getItem(SLEEP_STORAGE_KEY);
    if (!stored) return [];
    
    const records = JSON.parse(stored);
    return records.map((record: any) => ({
      ...record,
      sleep: {
        ...record.sleep,
        bedTime: new Date(record.sleep.bedTime),
        wakeTime: new Date(record.sleep.wakeTime)
      },
      createdAt: new Date(record.createdAt),
      updatedAt: new Date(record.updatedAt)
    }));
  } catch (error) {
    console.error('Error loading sleep records:', error);
    return [];
  }
}

/**
 * ローカルストレージに睡眠記録を保存します（内部使用）。
 *
 * @param records - 保存する睡眠記録の配列
 * @throws {Error} 保存に失敗した場合にエラーをスローします
 */
function saveSleepRecords(records: SleepRecord[]): void {
  try {
    localStorage.setItem(SLEEP_STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error('Error saving sleep records:', error);
    throw new Error('睡眠記録の保存に失敗しました');
  }
}

/**
 * ローカルストレージから睡眠目標を取得します（内部使用）。
 *
 * @returns 睡眠目標の配列
 */
function getStoredSleepGoals(): SleepGoal[] {
  try {
    const stored = localStorage.getItem(SLEEP_GOALS_STORAGE_KEY);
    if (!stored) return [];
    
    const goals = JSON.parse(stored);
    return goals.map((goal: any) => ({
      ...goal,
      createdAt: new Date(goal.createdAt)
    }));
  } catch (error) {
    console.error('Error loading sleep goals:', error);
    return [];
  }
}

/**
 * ローカルストレージに睡眠目標を保存します（内部使用）。
 *
 * @param goals - 保存する睡眠目標の配列
 * @throws {Error} 保存に失敗した場合にエラーをスローします
 */
function saveSleepGoals(goals: SleepGoal[]): void {
  try {
    localStorage.setItem(SLEEP_GOALS_STORAGE_KEY, JSON.stringify(goals));
  } catch (error) {
    console.error('Error saving sleep goals:', error);
    throw new Error('睡眠目標の保存に失敗しました');
  }
}

// ===== CRUD操作関数 =====

/**
 * 新しい睡眠記録を作成し、保存します。
 *
 * @param userId - ユーザーID
 * @param formData - 睡眠記録のフォームデータ
 * @returns 作成された睡眠記録オブジェクト
 * @throws {Error} 作成に失敗した場合にエラーをスローします
 */
export function createSleepRecord(userId: string, formData: SleepFormData): SleepRecord {
  try {
    const records = getStoredSleepRecords();
    
    const sleepDuration = calculateSleepDuration(formData.bedTime, formData.wakeTime);
    
    const newSleep: Sleep = {
      id: generateId(),
      bedTime: formData.bedTime,
      wakeTime: formData.wakeTime,
      sleepDuration,
      sleepQuality: formData.sleepQuality,
      note: formData.note
    };
    
    const newRecord: SleepRecord = {
      id: generateId(),
      userId,
      sleep: newSleep,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    records.unshift(newRecord); // 新しい記録を先頭に追加
    saveSleepRecords(records);
    
    return newRecord;
  } catch (error) {
    console.error('Error creating sleep record:', error);
    throw new Error('睡眠記録の作成に失敗しました');
  }
}

/**
 * 指定されたユーザーの睡眠記録を取得します。
 * ページネーションに対応しています。
 *
 * @param userId - ユーザーID
 * @param page - 取得するページ番号（デフォルト: 1）
 * @param pageSize - 1ページあたりの件数（デフォルト: 50）
 * @returns レコード配列、総件数、次のページがあるかどうかのフラグを含むオブジェクト
 * @throws {Error} 取得に失敗した場合にエラーをスローします
 */
export function getSleepRecords(userId: string, page: number = 1, pageSize: number = 50): {
  records: SleepRecord[];
  totalCount: number;
  hasMore: boolean;
} {
  try {
    const allRecords = getStoredSleepRecords()
      .filter(record => record.userId === userId)
      .sort((a, b) => b.sleep.wakeTime.getTime() - a.sleep.wakeTime.getTime());
    
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const records = allRecords.slice(startIndex, endIndex);
    
    return {
      records,
      totalCount: allRecords.length,
      hasMore: endIndex < allRecords.length
    };
  } catch (error) {
    console.error('Error getting sleep records:', error);
    throw new Error('睡眠記録の取得に失敗しました');
  }
}

/**
 * 指定されたIDを持つ睡眠記録を取得します。
 *
 * @param recordId - 睡眠記録のID
 * @returns 睡眠記録オブジェクト、または見つからない場合はnull
 */
export function getSleepRecord(recordId: string): SleepRecord | null {
  try {
    const records = getStoredSleepRecords();
    return records.find(record => record.id === recordId) || null;
  } catch (error) {
    console.error('Error getting sleep record:', error);
    return null;
  }
}

/**
 * 指定された睡眠記録を更新します。
 *
 * @param recordId - 更新する睡眠記録のID
 * @param formData - 更新内容を含むフォームデータ
 * @returns 更新後の睡眠記録オブジェクト
 * @throws {Error} 更新対象が見つからない場合や更新に失敗した場合にエラーをスローします
 */
export function updateSleepRecord(recordId: string, formData: SleepFormData): SleepRecord {
  try {
    const records = getStoredSleepRecords();
    const recordIndex = records.findIndex(record => record.id === recordId);
    
    if (recordIndex === -1) {
      throw new Error('更新対象の睡眠記録が見つかりません');
    }
    
    const sleepDuration = calculateSleepDuration(formData.bedTime, formData.wakeTime);
    const existingRecord = records[recordIndex];
    
    const updatedRecord: SleepRecord = {
      ...existingRecord,
      sleep: {
        ...existingRecord.sleep,
        bedTime: formData.bedTime,
        wakeTime: formData.wakeTime,
        sleepDuration,
        sleepQuality: formData.sleepQuality,
        note: formData.note
      },
      updatedAt: new Date()
    };
    
    records[recordIndex] = updatedRecord;
    saveSleepRecords(records);
    
    return updatedRecord;
  } catch (error) {
    console.error('Error updating sleep record:', error);
    throw new Error('睡眠記録の更新に失敗しました');
  }
}

/**
 * 指定された睡眠記録を削除します。
 *
 * @param recordId - 削除する睡眠記録のID
 * @returns 削除に成功した場合はtrue
 * @throws {Error} 削除対象が見つからない場合や削除に失敗した場合にエラーをスローします
 */
export function deleteSleepRecord(recordId: string): boolean {
  try {
    const records = getStoredSleepRecords();
    const filteredRecords = records.filter(record => record.id !== recordId);
    
    if (records.length === filteredRecords.length) {
      throw new Error('削除対象の睡眠記録が見つかりません');
    }
    
    saveSleepRecords(filteredRecords);
    return true;
  } catch (error) {
    console.error('Error deleting sleep record:', error);
    throw new Error('睡眠記録の削除に失敗しました');
  }
}

// ===== 統計計算関数 =====

/**
 * ユーザーの睡眠統計を計算します。
 * 平均睡眠時間、平均就寝/起床時間、睡眠の質、一貫性などを算出します。
 *
 * @param userId - ユーザーID
 * @returns 睡眠統計情報オブジェクト
 * @throws {Error} 計算に失敗した場合にエラーをスローします
 */
export function calculateSleepStats(userId: string): SleepStats {
  try {
    const { records } = getSleepRecords(userId, 1, 1000); // 最新1000件を取得
    
    if (records.length === 0) {
      return {
        averageSleepDuration: 0,
        averageBedTime: '00:00',
        averageWakeTime: '00:00',
        averageSleepQuality: 0,
        sleepConsistency: 0,
        weeklyTrend: 'stable'
      };
    }
    
    // 平均睡眠時間
    const totalDuration = records.reduce((sum, record) => sum + record.sleep.sleepDuration, 0);
    const averageSleepDuration = Math.round(totalDuration / records.length);
    
    // 平均就寝時刻と起床時刻の計算
    const bedTimes = records.map(record => {
      const bedTime = record.sleep.bedTime;
      return bedTime.getHours() * 60 + bedTime.getMinutes();
    });
    
    const wakeTimes = records.map(record => {
      const wakeTime = record.sleep.wakeTime;
      return wakeTime.getHours() * 60 + wakeTime.getMinutes();
    });
    
    const avgBedTimeMinutes = Math.round(bedTimes.reduce((sum, time) => sum + time, 0) / bedTimes.length);
    const avgWakeTimeMinutes = Math.round(wakeTimes.reduce((sum, time) => sum + time, 0) / wakeTimes.length);
    
    const averageBedTime = formatMinutesToHoursMinutes(avgBedTimeMinutes);
    const averageWakeTime = formatMinutesToHoursMinutes(avgWakeTimeMinutes);
    
    // 平均睡眠の質
    const totalQuality = records.reduce((sum, record) => sum + record.sleep.sleepQuality, 0);
    const averageSleepQuality = parseFloat((totalQuality / records.length).toFixed(1));
    
    // 睡眠の一貫性（標準偏差ベース）
    const durationVariance = records.reduce((sum, record) => {
      const diff = record.sleep.sleepDuration - averageSleepDuration;
      return sum + (diff * diff);
    }, 0) / records.length;
    const durationStdDev = Math.sqrt(durationVariance);
    const sleepConsistency = Math.max(0, Math.min(100, 100 - (durationStdDev / 60) * 20)); // 標準偏差60分で20%減
    
    // 週間トレンド（直近7日と前の7日を比較）
    let weeklyTrend: 'improving' | 'declining' | 'stable' = 'stable';
    if (records.length >= 14) {
      const recent7Days = records.slice(0, 7);
      const previous7Days = records.slice(7, 14);
      
      const recentAvg = recent7Days.reduce((sum, record) => sum + record.sleep.sleepQuality, 0) / 7;
      const previousAvg = previous7Days.reduce((sum, record) => sum + record.sleep.sleepQuality, 0) / 7;
      
      const difference = recentAvg - previousAvg;
      if (difference > 0.3) weeklyTrend = 'improving';
      else if (difference < -0.3) weeklyTrend = 'declining';
    }
    
    return {
      averageSleepDuration,
      averageBedTime,
      averageWakeTime,
      averageSleepQuality,
      sleepConsistency: Math.round(sleepConsistency),
      weeklyTrend
    };
  } catch (error) {
    console.error('Error calculating sleep stats:', error);
    throw new Error('睡眠統計の計算に失敗しました');
  }
}

// ===== 目標管理関数 =====

/**
 * 新しい睡眠目標を作成し、保存します。
 * 既存のアクティブな目標は自動的に無効化されます。
 *
 * @param userId - ユーザーID
 * @param targetSleepDuration - 目標睡眠時間（分）
 * @param targetBedTime - 目標就寝時刻 (HH:mm)
 * @param targetWakeTime - 目標起床時刻 (HH:mm)
 * @returns 作成された睡眠目標オブジェクト
 * @throws {Error} 作成に失敗した場合にエラーをスローします
 */
export function createSleepGoal(
  userId: string, 
  targetSleepDuration: number, 
  targetBedTime: string, 
  targetWakeTime: string
): SleepGoal {
  try {
    const goals = getStoredSleepGoals();
    
    const newGoal: SleepGoal = {
      id: generateId(),
      userId,
      targetSleepDuration,
      targetBedTime,
      targetWakeTime,
      isActive: true,
      createdAt: new Date()
    };
    
    // 既存のアクティブな目標を無効化
    const updatedGoals = goals.map(goal => 
      goal.userId === userId && goal.isActive 
        ? { ...goal, isActive: false }
        : goal
    );
    
    updatedGoals.push(newGoal);
    saveSleepGoals(updatedGoals);
    
    return newGoal;
  } catch (error) {
    console.error('Error creating sleep goal:', error);
    throw new Error('睡眠目標の作成に失敗しました');
  }
}

/**
 * ユーザーのアクティブな睡眠目標を取得します。
 *
 * @param userId - ユーザーID
 * @returns アクティブな睡眠目標オブジェクト、または存在しない場合はnull
 */
export function getActiveSleepGoal(userId: string): SleepGoal | null {
  try {
    const goals = getStoredSleepGoals();
    return goals.find(goal => goal.userId === userId && goal.isActive) || null;
  } catch (error) {
    console.error('Error getting active sleep goal:', error);
    return null;
  }
}

/**
 * 指定された睡眠目標を更新します。
 *
 * @param goalId - 更新する目標のID
 * @param targetSleepDuration - 新しい目標睡眠時間
 * @param targetBedTime - 新しい目標就寝時刻
 * @param targetWakeTime - 新しい目標起床時刻
 * @returns 更新後の睡眠目標オブジェクト
 * @throws {Error} 更新対象が見つからない場合や更新に失敗した場合にエラーをスローします
 */
export function updateSleepGoal(
  goalId: string, 
  targetSleepDuration: number, 
  targetBedTime: string, 
  targetWakeTime: string
): SleepGoal {
  try {
    const goals = getStoredSleepGoals();
    const goalIndex = goals.findIndex(goal => goal.id === goalId);
    
    if (goalIndex === -1) {
      throw new Error('更新対象の睡眠目標が見つかりません');
    }
    
    const updatedGoal = {
      ...goals[goalIndex],
      targetSleepDuration,
      targetBedTime,
      targetWakeTime
    };
    
    goals[goalIndex] = updatedGoal;
    saveSleepGoals(goals);
    
    return updatedGoal;
  } catch (error) {
    console.error('Error updating sleep goal:', error);
    throw new Error('睡眠目標の更新に失敗しました');
  }
}

/**
 * 指定された睡眠目標を削除します。
 *
 * @param goalId - 削除する目標のID
 * @returns 削除に成功した場合はtrue
 * @throws {Error} 削除対象が見つからない場合や削除に失敗した場合にエラーをスローします
 */
export function deleteSleepGoal(goalId: string): boolean {
  try {
    const goals = getStoredSleepGoals();
    const filteredGoals = goals.filter(goal => goal.id !== goalId);
    
    if (goals.length === filteredGoals.length) {
      throw new Error('削除対象の睡眠目標が見つかりません');
    }
    
    saveSleepGoals(filteredGoals);
    return true;
  } catch (error) {
    console.error('Error deleting sleep goal:', error);
    throw new Error('睡眠目標の削除に失敗しました');
  }
}

// ===== 睡眠分析関数 =====

/**
 * 指定された日付範囲に含まれる睡眠記録を取得します（起床時間ベース）。
 *
 * @param userId - ユーザーID
 * @param startDate - 開始日
 * @param endDate - 終了日
 * @returns 指定期間内の睡眠記録配列
 * @throws {Error} 取得に失敗した場合にエラーをスローします
 */
export function getSleepRecordsByDateRange(
  userId: string, 
  startDate: Date, 
  endDate: Date
): SleepRecord[] {
  try {
    const { records } = getSleepRecords(userId, 1, 1000);
    return records.filter(record => {
      const wakeDate = record.sleep.wakeTime;
      return wakeDate >= startDate && wakeDate <= endDate;
    });
  } catch (error) {
    console.error('Error getting sleep records by date range:', error);
    throw new Error('期間指定での睡眠記録取得に失敗しました');
  }
}
