/**
 * X 的字數算法：網址固定 23，中日韓與全形字算 2，其他算 1，上限 280。
 * 範圍取自 twitter-text 公開的 v3 設定。
 */
export function weightedLength(text: string): number {
  let total = 0;
  const withoutUrls = text.replace(/https?:\/\/\S+/g, () => {
    total += 23;
    return '';
  });
  for (const char of withoutUrls) {
    const code = char.codePointAt(0) ?? 0;
    const single =
      code <= 4351 || (code >= 8192 && code <= 8205) || (code >= 8208 && code <= 8223) || (code >= 8242 && code <= 8247);
    total += single ? 1 : 2;
  }
  return total;
}

export const X_LIMIT = 280;

export function intentUrl(text: string): string {
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
}

/** 只有真的放上網之後，分享文字才附網址。本機預覽的網址別人打不開。 */
export function publicUrl(location: { protocol: string; hostname: string; origin: string; pathname: string }): string {
  const local = /^(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.|\[::1\])/.test(location.hostname);
  return location.protocol === 'https:' && !local ? location.origin + location.pathname : '';
}
