import type { Lang } from '../data/types.ts';

export const DISPLAY_FAMILY: Record<Lang, string> = {
  zh: "'Lubrifont TC'",
  en: "'Lubrifont TC'",
  ja: "'Lubrifont JP'",
};

/** 內文與玩家自己輸入的字用系統字體，什麼字都印得出來 */
export const SYSTEM_STACK: Record<Lang, string> = {
  zh: "'PingFang TC','Noto Sans TC','Microsoft JhengHei',system-ui,sans-serif",
  en: "system-ui,-apple-system,'Segoe UI','PingFang TC','Noto Sans TC',sans-serif",
  ja: "'Hiragino Sans','Noto Sans JP','Yu Gothic UI',Meiryo,system-ui,sans-serif",
};

/** 依語言載入展示字體，只下載需要的那一份。失敗就用系統字體，不擋遊戲。 */
export async function loadFonts(lang: Lang, sample = ''): Promise<void> {
  try {
    await (lang === 'ja' ? import('../fonts/jp.css') : import('../fonts/tc.css'));
    await document.fonts.load(`40px ${DISPLAY_FAMILY[lang]}`, `高専0A${sample}`);
  } catch {
    // 用系統字體頂著
  }
}
