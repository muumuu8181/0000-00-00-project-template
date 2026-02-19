/**
 * ユーザー情報インターフェース
 */
export interface User {
  /** ユーザーID */
  id: string;
  /** ユーザー名 */
  name: string;
  /** メールアドレス */
  email: string;
  /** 作成日時 */
  createdAt: Date;
}

/**
 * アプリケーション設定インターフェース
 */
export interface AppConfig {
  /** APIのエンドポイントURL */
  apiUrl: string;
  /** アプリケーションのバージョン */
  version: string;
  /** デバッグモードフラグ */
  debug: boolean;
}
