/**
 * 把玩家輸入的東西整理成 X 帳號。
 * 接受 name、@name、x.com/name、https://twitter.com/name?s=20。
 * 不合規則就回 null（X 帳號只能是 1 到 15 個英數字或底線）。
 */
export function parseHandle(input: string): string | null {
  const text = input.trim().replace(/^＠/, '@');
  const url = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/@?([^/?#\s]+)/i.exec(text);
  const candidate = url?.[1] ?? text.replace(/^@/, '');
  return /^[A-Za-z0-9_]{1,15}$/.test(candidate) ? candidate : null;
}
