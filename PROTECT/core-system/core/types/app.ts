// Universal App Template の型定義

// ===== 共通型定義 =====
/**
 * アプリケーションのタブ識別子
 */
export type AppTab = 'weight' | 'sleep' | 'todo' | 'dashboard';

/**
 * アプリケーションの全体状態
 */
export interface AppState {
  /** 現在選択されているタブ */
  currentTab: AppTab;
  /** 読み込み中フラグ */
  isLoading: boolean;
  /** エラーメッセージ（nullの場合はエラーなし） */
  error: string | null;
}

// ===== 体重管理 =====
/**
 * 体重データ
 */
export interface Weight {
  /** 一意の識別子 */
  id: string;
  /** 体重の値（kg単位） */
  value: number;
  /** 単位 ('kg' | 'lb') */
  unit: 'kg' | 'lb';
  /** 測定日時 */
  measuredAt: Date;
  /** メモ（任意） */
  note?: string;
}

/**
 * 体重記録（メタデータ含む）
 */
export interface WeightRecord {
  /** 一意の識別子 */
  id: string;
  /** ユーザーID */
  userId: string;
  /** 体重データ */
  weight: Weight;
  /** BMI値 */
  bmi?: number;
  /** 体脂肪率 (%) */
  bodyFatPercentage?: number;
  /** 筋肉量 (kg) */
  muscleMass?: number;
  /** 作成日時 */
  createdAt: Date;
  /** 更新日時 */
  updatedAt: Date;
}

/**
 * 体重目標
 */
export interface WeightGoal {
  /** 一意の識別子 */
  id: string;
  /** ユーザーID */
  userId: string;
  /** 目標体重 */
  targetWeight: number;
  /** 目標達成予定日 */
  targetDate: Date;
  /** 目標設定時の体重 */
  currentWeight: number;
  /** アクティブフラグ */
  isActive: boolean;
  /** 作成日時 */
  createdAt: Date;
}

/**
 * 体重統計情報
 */
export interface WeightStats {
  /** 現在の体重 */
  currentWeight: number;
  /** 前回の体重 */
  previousWeight: number;
  /** 前回からの体重変化量 */
  weightChange: number;
  /** 週間平均体重 */
  averageWeekly: number;
  /** 月間平均体重 */
  averageMonthly: number;
  /** BMIカテゴリ */
  bmiCategory: 'underweight' | 'normal' | 'overweight' | 'obese';
}

// ===== 睡眠管理 =====
/**
 * 睡眠データ
 */
export interface Sleep {
  /** 一意の識別子 */
  id: string;
  /** 就寝時刻 */
  bedTime: Date;
  /** 起床時刻 */
  wakeTime: Date;
  /** 睡眠時間（分単位） */
  sleepDuration: number;
  /** 睡眠の質（1:悪い - 5:良い） */
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  /** メモ（任意） */
  note?: string;
}

/**
 * 睡眠記録（メタデータ含む）
 */
export interface SleepRecord {
  /** 一意の識別子 */
  id: string;
  /** ユーザーID */
  userId: string;
  /** 睡眠データ */
  sleep: Sleep;
  /** 深い睡眠時間（分単位） */
  deepSleep?: number;
  /** 浅い睡眠時間（分単位） */
  lightSleep?: number;
  /** レム睡眠時間（分単位） */
  remSleep?: number;
  /** 覚醒時間（分単位） */
  awakeTime?: number;
  /** 作成日時 */
  createdAt: Date;
  /** 更新日時 */
  updatedAt: Date;
}

/**
 * 睡眠目標
 */
export interface SleepGoal {
  /** 一意の識別子 */
  id: string;
  /** ユーザーID */
  userId: string;
  /** 目標睡眠時間（分単位） */
  targetSleepDuration: number;
  /** 目標就寝時刻 (HH:mm形式) */
  targetBedTime: string;
  /** 目標起床時刻 (HH:mm形式) */
  targetWakeTime: string;
  /** アクティブフラグ */
  isActive: boolean;
  /** 作成日時 */
  createdAt: Date;
}

/**
 * 睡眠統計情報
 */
export interface SleepStats {
  /** 平均睡眠時間（分単位） */
  averageSleepDuration: number;
  /** 平均就寝時刻 (HH:mm) */
  averageBedTime: string;
  /** 平均起床時刻 (HH:mm) */
  averageWakeTime: string;
  /** 平均睡眠の質 */
  averageSleepQuality: number;
  /** 睡眠の一貫性スコア (0-100) */
  sleepConsistency: number;
  /** 週間トレンド */
  weeklyTrend: 'improving' | 'declining' | 'stable';
}

// ===== ToDo管理 =====
/** Todoの優先度 */
export type TodoPriority = 'low' | 'medium' | 'high' | 'urgent';
/** Todoのステータス */
export type TodoStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
/** Todoのカテゴリ */
export type TodoCategory = 'work' | 'personal' | 'health' | 'finance' | 'learning' | 'other';

/**
 * Todoアイテム
 */
export interface Todo {
  /** 一意の識別子 */
  id: string;
  /** タイトル */
  title: string;
  /** 説明（任意） */
  description?: string;
  /** 優先度 */
  priority: TodoPriority;
  /** ステータス */
  status: TodoStatus;
  /** カテゴリ */
  category: TodoCategory;
  /** 期限日（任意） */
  dueDate?: Date;
  /** 推定所要時間（分単位、任意） */
  estimatedDuration?: number;
  /** タグ配列 */
  tags: string[];
  /** 作成日時 */
  createdAt: Date;
  /** 更新日時 */
  updatedAt: Date;
  /** 完了日時（任意） */
  completedAt?: Date;
}

/**
 * Todoフィルター条件
 */
export interface TodoFilter {
  /** ステータス（複数可） */
  status?: TodoStatus[];
  /** 優先度（複数可） */
  priority?: TodoPriority[];
  /** カテゴリ（複数可） */
  category?: TodoCategory[];
  /** 日付範囲 */
  dateRange?: {
    start: Date;
    end: Date;
  };
  /** タグ（複数可） */
  tags?: string[];
  /** 検索テキスト */
  searchText?: string;
}

/**
 * Todo統計情報
 */
export interface TodoStats {
  /** 全Todo数 */
  totalTodos: number;
  /** 完了済みTodo数 */
  completedTodos: number;
  /** 未完了Todo数 */
  pendingTodos: number;
  /** 期限切れTodo数 */
  overdueTodos: number;
  /** 完了率 (0-100) */
  completionRate: number;
  /** 平均完了時間（日単位） */
  averageCompletionTime: number;
  /** 生産性スコア (0-100) */
  productivityScore: number;
}

// ===== API レスポンス型 =====
/**
 * 汎用APIレスポンス
 */
export interface ApiResponse<T> {
  /** 成功フラグ */
  success: boolean;
  /** レスポンスデータ */
  data: T;
  /** メッセージ（任意） */
  message?: string;
  /** エラーメッセージ（任意） */
  error?: string;
  /** タイムスタンプ */
  timestamp: Date;
}

/**
 * ページネーション付きレスポンス
 */
export interface PaginatedResponse<T> {
  /** アイテム配列 */
  items: T[];
  /** 総件数 */
  totalCount: number;
  /** 現在のページ番号 */
  page: number;
  /** 1ページあたりの件数 */
  pageSize: number;
  /** 総ページ数 */
  totalPages: number;
}

// ===== フォーム型定義 =====
/**
 * 体重入力フォームデータ
 */
export interface WeightFormData {
  value: number;
  unit: 'kg' | 'lb';
  measuredAt: Date;
  note?: string;
  bodyFatPercentage?: number;
  muscleMass?: number;
}

/**
 * 睡眠記録入力フォームデータ
 */
export interface SleepFormData {
  bedTime: Date;
  wakeTime: Date;
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  note?: string;
}

/**
 * Todo入力フォームデータ
 */
export interface TodoFormData {
  title: string;
  description?: string;
  priority: TodoPriority;
  category: TodoCategory;
  dueDate?: Date;
  estimatedDuration?: number;
  tags: string[];
}

// ===== 設定関連 =====
/**
 * アプリケーション設定
 */
export interface AppSettings {
  /** ユーザーID */
  userId: string;
  /** テーマ設定 */
  theme: 'light' | 'dark' | 'auto';
  /** 言語設定 */
  language: 'ja' | 'en';
  /** タイムゾーン */
  timezone: string;
  /** 通知設定 */
  notifications: {
    weight: boolean;
    sleep: boolean;
    todo: boolean;
    reminders: boolean;
  };
  /** 単位設定 */
  units: {
    weight: 'kg' | 'lb';
    temperature: 'celsius' | 'fahrenheit';
  };
  /** プライバシー設定 */
  privacy: {
    dataSharing: boolean;
    analytics: boolean;
  };
}

// ===== ダッシュボード関連 =====
/**
 * ダッシュボード表示用データ
 */
export interface DashboardData {
  weightStats: WeightStats;
  sleepStats: SleepStats;
  todoStats: TodoStats;
  recentActivities: ActivityRecord[];
  insights: InsightRecord[];
}

/**
 * アクティビティ履歴レコード
 */
export interface ActivityRecord {
  id: string;
  type: 'weight' | 'sleep' | 'todo';
  action: string;
  timestamp: Date;
  data: any;
}

/**
 * インサイト（分析・助言）レコード
 */
export interface InsightRecord {
  id: string;
  type: 'tip' | 'warning' | 'achievement' | 'trend';
  title: string;
  message: string;
  category: 'weight' | 'sleep' | 'todo' | 'general';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  isRead: boolean;
}
