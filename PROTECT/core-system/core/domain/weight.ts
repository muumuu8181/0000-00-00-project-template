// 体重管理ドメインロジック
import { Weight, WeightRecord, WeightGoal, WeightStats, WeightFormData } from '../types/app';

// ===== 定数定義 =====
const WEIGHT_STORAGE_KEY = 'integrated_life_app_weight_records';
const WEIGHT_GOALS_STORAGE_KEY = 'integrated_life_app_weight_goals';

// ===== ユーティリティ関数 =====

/**
 * 身長と体重からBMI（Body Mass Index）を計算します。
 *
 * @param weightKg - 体重（kg）
 * @param heightCm - 身長（cm）
 * @returns 計算されたBMI値（小数点第2位以下四捨五入）
 */
export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
}

/**
 * BMI値に基づいてカテゴリ（低体重、普通、肥満など）を判定します。
 *
 * @param bmi - BMI値
 * @returns BMIカテゴリ ('underweight' | 'normal' | 'overweight' | 'obese')
 */
export function getBMICategory(bmi: number): 'underweight' | 'normal' | 'overweight' | 'obese' {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25.0) return 'normal';
  if (bmi < 30.0) return 'overweight';
  return 'obese';
}

/**
 * 体重の単位（kg/lb）を変換します。
 *
 * @param value - 変換する体重の値
 * @param fromUnit - 変換元の単位 ('kg' | 'lb')
 * @param toUnit - 変換先の単位 ('kg' | 'lb')
 * @returns 変換後の体重の値（小数点第2位以下四捨五入）
 */
export function convertWeightUnit(value: number, fromUnit: 'kg' | 'lb', toUnit: 'kg' | 'lb'): number {
  if (fromUnit === toUnit) return value;
  
  if (fromUnit === 'kg' && toUnit === 'lb') {
    return parseFloat((value * 2.20462).toFixed(1));
  }
  
  if (fromUnit === 'lb' && toUnit === 'kg') {
    return parseFloat((value / 2.20462).toFixed(1));
  }
  
  return value;
}

/**
 * 一意のIDを生成します（内部使用）。
 *
 * @returns 生成されたID文字列
 */
function generateId(): string {
  return `weight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// ===== データ永続化関数 =====

/**
 * ローカルストレージから体重記録を取得します（内部使用）。
 *
 * @returns 体重記録の配列
 */
function getStoredWeightRecords(): WeightRecord[] {
  try {
    const stored = localStorage.getItem(WEIGHT_STORAGE_KEY);
    if (!stored) return [];
    
    const records = JSON.parse(stored);
    return records.map((record: any) => ({
      ...record,
      weight: {
        ...record.weight,
        measuredAt: new Date(record.weight.measuredAt)
      },
      createdAt: new Date(record.createdAt),
      updatedAt: new Date(record.updatedAt)
    }));
  } catch (error) {
    console.error('Error loading weight records:', error);
    return [];
  }
}

/**
 * ローカルストレージに体重記録を保存します（内部使用）。
 *
 * @param records - 保存する体重記録の配列
 * @throws {Error} 保存に失敗した場合にエラーをスローします
 */
function saveWeightRecords(records: WeightRecord[]): void {
  try {
    localStorage.setItem(WEIGHT_STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error('Error saving weight records:', error);
    throw new Error('体重記録の保存に失敗しました');
  }
}

/**
 * ローカルストレージから体重目標を取得します（内部使用）。
 *
 * @returns 体重目標の配列
 */
function getStoredWeightGoals(): WeightGoal[] {
  try {
    const stored = localStorage.getItem(WEIGHT_GOALS_STORAGE_KEY);
    if (!stored) return [];
    
    const goals = JSON.parse(stored);
    return goals.map((goal: any) => ({
      ...goal,
      targetDate: new Date(goal.targetDate),
      createdAt: new Date(goal.createdAt)
    }));
  } catch (error) {
    console.error('Error loading weight goals:', error);
    return [];
  }
}

/**
 * ローカルストレージに体重目標を保存します（内部使用）。
 *
 * @param goals - 保存する体重目標の配列
 * @throws {Error} 保存に失敗した場合にエラーをスローします
 */
function saveWeightGoals(goals: WeightGoal[]): void {
  try {
    localStorage.setItem(WEIGHT_GOALS_STORAGE_KEY, JSON.stringify(goals));
  } catch (error) {
    console.error('Error saving weight goals:', error);
    throw new Error('体重目標の保存に失敗しました');
  }
}

// ===== CRUD操作関数 =====

/**
 * 新しい体重記録を作成し、保存します。
 *
 * @param userId - ユーザーID
 * @param formData - 体重データの入力フォームデータ
 * @returns 作成された体重記録オブジェクト
 * @throws {Error} 保存に失敗した場合にエラーをスローします
 */
export function createWeightRecord(userId: string, formData: WeightFormData): WeightRecord {
  try {
    const records = getStoredWeightRecords();
    
    const newWeight: Weight = {
      id: generateId(),
      value: formData.value,
      unit: formData.unit,
      measuredAt: formData.measuredAt,
      note: formData.note
    };
    
    const newRecord: WeightRecord = {
      id: generateId(),
      userId,
      weight: newWeight,
      bmi: formData.bodyFatPercentage ? undefined : undefined, // BMI計算は身長が必要
      bodyFatPercentage: formData.bodyFatPercentage,
      muscleMass: formData.muscleMass,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    records.unshift(newRecord); // 新しい記録を先頭に追加
    saveWeightRecords(records);
    
    return newRecord;
  } catch (error) {
    console.error('Error creating weight record:', error);
    throw new Error('体重記録の作成に失敗しました');
  }
}

/**
 * 指定されたユーザーの体重記録を取得します。
 * ページネーションに対応しています。
 *
 * @param userId - ユーザーID
 * @param page - 取得するページ番号（デフォルト: 1）
 * @param pageSize - 1ページあたりの件数（デフォルト: 50）
 * @returns レコード配列、総件数、次のページがあるかどうかのフラグを含むオブジェクト
 * @throws {Error} 取得に失敗した場合にエラーをスローします
 */
export function getWeightRecords(userId: string, page: number = 1, pageSize: number = 50): {
  records: WeightRecord[];
  totalCount: number;
  hasMore: boolean;
} {
  try {
    const allRecords = getStoredWeightRecords()
      .filter(record => record.userId === userId)
      .sort((a, b) => b.weight.measuredAt.getTime() - a.weight.measuredAt.getTime());
    
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const records = allRecords.slice(startIndex, endIndex);
    
    return {
      records,
      totalCount: allRecords.length,
      hasMore: endIndex < allRecords.length
    };
  } catch (error) {
    console.error('Error getting weight records:', error);
    throw new Error('体重記録の取得に失敗しました');
  }
}

/**
 * 特定のIDを持つ体重記録を取得します。
 *
 * @param recordId - 体重記録ID
 * @returns 体重記録オブジェクト、または見つからない場合はnull
 */
export function getWeightRecord(recordId: string): WeightRecord | null {
  try {
    const records = getStoredWeightRecords();
    return records.find(record => record.id === recordId) || null;
  } catch (error) {
    console.error('Error getting weight record:', error);
    return null;
  }
}

/**
 * 指定された体重記録を更新します。
 *
 * @param recordId - 更新する体重記録のID
 * @param formData - 更新データを含むフォームデータ
 * @returns 更新後の体重記録オブジェクト
 * @throws {Error} 更新対象が見つからない場合や更新に失敗した場合にエラーをスローします
 */
export function updateWeightRecord(recordId: string, formData: WeightFormData): WeightRecord {
  try {
    const records = getStoredWeightRecords();
    const recordIndex = records.findIndex(record => record.id === recordId);
    
    if (recordIndex === -1) {
      throw new Error('更新対象の体重記録が見つかりません');
    }
    
    const existingRecord = records[recordIndex];
    const updatedRecord: WeightRecord = {
      ...existingRecord,
      weight: {
        ...existingRecord.weight,
        value: formData.value,
        unit: formData.unit,
        measuredAt: formData.measuredAt,
        note: formData.note
      },
      bodyFatPercentage: formData.bodyFatPercentage,
      muscleMass: formData.muscleMass,
      updatedAt: new Date()
    };
    
    records[recordIndex] = updatedRecord;
    saveWeightRecords(records);
    
    return updatedRecord;
  } catch (error) {
    console.error('Error updating weight record:', error);
    throw new Error('体重記録の更新に失敗しました');
  }
}

/**
 * 指定された体重記録を削除します。
 *
 * @param recordId - 削除する体重記録のID
 * @returns 削除に成功した場合はtrue
 * @throws {Error} 削除対象が見つからない場合や削除に失敗した場合にエラーをスローします
 */
export function deleteWeightRecord(recordId: string): boolean {
  try {
    const records = getStoredWeightRecords();
    const filteredRecords = records.filter(record => record.id !== recordId);
    
    if (records.length === filteredRecords.length) {
      throw new Error('削除対象の体重記録が見つかりません');
    }
    
    saveWeightRecords(filteredRecords);
    return true;
  } catch (error) {
    console.error('Error deleting weight record:', error);
    throw new Error('体重記録の削除に失敗しました');
  }
}

// ===== 統計計算関数 =====

/**
 * ユーザーの体重統計情報を計算します。
 * 現在の体重、前回の体重、変化量、平均値、BMIカテゴリなどを算出します。
 *
 * @param userId - ユーザーID
 * @returns 体重統計情報オブジェクト
 * @throws {Error} 統計の計算に失敗した場合にエラーをスローします
 */
export function calculateWeightStats(userId: string): WeightStats {
  try {
    const { records } = getWeightRecords(userId, 1, 1000); // 最新1000件を取得
    
    if (records.length === 0) {
      return {
        currentWeight: 0,
        previousWeight: 0,
        weightChange: 0,
        averageWeekly: 0,
        averageMonthly: 0,
        bmiCategory: 'normal'
      };
    }
    
    const currentWeight = records[0].weight.value;
    const previousWeight = records.length > 1 ? records[1].weight.value : currentWeight;
    const weightChange = currentWeight - previousWeight;
    
    // 週間平均（過去7日間）
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklyRecords = records.filter(record => 
      record.weight.measuredAt >= oneWeekAgo
    );
    const averageWeekly = weeklyRecords.length > 0 
      ? parseFloat((weeklyRecords.reduce((sum, record) => sum + record.weight.value, 0) / weeklyRecords.length).toFixed(1))
      : currentWeight;
    
    // 月間平均（過去30日間）
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
    const monthlyRecords = records.filter(record => 
      record.weight.measuredAt >= oneMonthAgo
    );
    const averageMonthly = monthlyRecords.length > 0
      ? parseFloat((monthlyRecords.reduce((sum, record) => sum + record.weight.value, 0) / monthlyRecords.length).toFixed(1))
      : currentWeight;
    
    // BMIカテゴリ（身長データがないので仮の値170cmで計算）
    const bmi = calculateBMI(currentWeight, 170);
    const bmiCategory = getBMICategory(bmi);
    
    return {
      currentWeight,
      previousWeight,
      weightChange: parseFloat(weightChange.toFixed(1)),
      averageWeekly,
      averageMonthly,
      bmiCategory
    };
  } catch (error) {
    console.error('Error calculating weight stats:', error);
    throw new Error('体重統計の計算に失敗しました');
  }
}

// ===== 目標管理関数 =====

/**
 * 新しい体重目標を作成し、保存します。
 * 既存のアクティブな目標は自動的に無効化されます。
 *
 * @param userId - ユーザーID
 * @param targetWeight - 目標体重
 * @param targetDate - 目標達成予定日
 * @returns 作成された体重目標オブジェクト
 * @throws {Error} 作成に失敗した場合にエラーをスローします
 */
export function createWeightGoal(userId: string, targetWeight: number, targetDate: Date): WeightGoal {
  try {
    const goals = getStoredWeightGoals();
    const { records } = getWeightRecords(userId, 1, 1);
    const currentWeight = records.length > 0 ? records[0].weight.value : 0;
    
    const newGoal: WeightGoal = {
      id: generateId(),
      userId,
      targetWeight,
      targetDate,
      currentWeight,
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
    saveWeightGoals(updatedGoals);
    
    return newGoal;
  } catch (error) {
    console.error('Error creating weight goal:', error);
    throw new Error('体重目標の作成に失敗しました');
  }
}

/**
 * ユーザーのアクティブな体重目標を取得します。
 *
 * @param userId - ユーザーID
 * @returns アクティブな体重目標オブジェクト、または存在しない場合はnull
 */
export function getActiveWeightGoal(userId: string): WeightGoal | null {
  try {
    const goals = getStoredWeightGoals();
    return goals.find(goal => goal.userId === userId && goal.isActive) || null;
  } catch (error) {
    console.error('Error getting active weight goal:', error);
    return null;
  }
}

/**
 * 指定された体重目標を更新します。
 *
 * @param goalId - 更新する目標のID
 * @param targetWeight - 新しい目標体重
 * @param targetDate - 新しい目標達成予定日
 * @returns 更新後の体重目標オブジェクト
 * @throws {Error} 更新対象が見つからない場合や更新に失敗した場合にエラーをスローします
 */
export function updateWeightGoal(goalId: string, targetWeight: number, targetDate: Date): WeightGoal {
  try {
    const goals = getStoredWeightGoals();
    const goalIndex = goals.findIndex(goal => goal.id === goalId);
    
    if (goalIndex === -1) {
      throw new Error('更新対象の体重目標が見つかりません');
    }
    
    const updatedGoal = {
      ...goals[goalIndex],
      targetWeight,
      targetDate
    };
    
    goals[goalIndex] = updatedGoal;
    saveWeightGoals(goals);
    
    return updatedGoal;
  } catch (error) {
    console.error('Error updating weight goal:', error);
    throw new Error('体重目標の更新に失敗しました');
  }
}

/**
 * 指定された体重目標を削除します。
 *
 * @param goalId - 削除する目標のID
 * @returns 削除に成功した場合はtrue
 * @throws {Error} 削除対象が見つからない場合や削除に失敗した場合にエラーをスローします
 */
export function deleteWeightGoal(goalId: string): boolean {
  try {
    const goals = getStoredWeightGoals();
    const filteredGoals = goals.filter(goal => goal.id !== goalId);
    
    if (goals.length === filteredGoals.length) {
      throw new Error('削除対象の体重目標が見つかりません');
    }
    
    saveWeightGoals(filteredGoals);
    return true;
  } catch (error) {
    console.error('Error deleting weight goal:', error);
    throw new Error('体重目標の削除に失敗しました');
  }
}
