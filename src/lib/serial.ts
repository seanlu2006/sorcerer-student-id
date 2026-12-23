import type { FactionId, Lang } from '../data/types.ts';

const PREFIX: Record<FactionId, string> = { kosen: 'K', mahoraga: 'M', sukuna: 'S' };

function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** 證號：陣營字首 + 西元年末兩碼 + 6 位數字。同一份資料永遠得到同一個號碼。 */
export function makeSerial(faction: FactionId, issuedAt: number, seed: string): string {
  const year = String(new Date(issuedAt).getFullYear()).slice(-2);
  const digits = String(fnv1a(`${faction}|${issuedAt}|${seed}`) % 1_000_000).padStart(6, '0');
  return `${PREFIX[faction]}${year}-${digits.slice(0, 3)}-${digits.slice(3)}`;
}

const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(time: number, lang: Lang): string {
  const date = new Date(time);
  const [y, m, d] = [date.getFullYear(), date.getMonth(), date.getDate()];
  return lang === 'en' ? `${d} ${EN_MONTHS[m] ?? ''} ${y}` : `${y}年${m + 1}月${d}日`;
}
