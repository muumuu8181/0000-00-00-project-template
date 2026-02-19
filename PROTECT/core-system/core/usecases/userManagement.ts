import type { User } from '../types';

/**
 * 新しいユーザーを作成します。
 * ランダムなIDを生成し、作成日時を設定します。
 *
 * @param name - ユーザー名
 * @param email - メールアドレス
 * @returns 作成されたユーザーオブジェクト
 * @throws {Error} 名前またはメールアドレスが指定されていない場合にエラーをスローします
 */
export function createUser(name: string, email: string): User {
  if (!name || !email) {
    throw new Error('Name and email are required');
  }

  return {
    id: Math.random().toString(36).substr(2, 9),
    name,
    email,
    createdAt: new Date()
  };
}
