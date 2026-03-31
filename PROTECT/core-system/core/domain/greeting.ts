/**
 * 指定された名前に対する挨拶メッセージを生成します。
 *
 * @param name - 挨拶する相手の名前
 * @returns 挨拶メッセージ（"Hello, {name}!"）
 * @throws {Error} 名前が空または空白のみの場合にエラーをスローします
 */
export function greet(name: string): string {
  if (!name || name.trim() === '') {
    throw new Error('Name cannot be empty');
  }
  return `Hello, ${name}!`;
}
