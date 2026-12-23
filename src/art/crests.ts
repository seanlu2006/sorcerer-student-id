import type { FactionId } from '../data/types.ts';

/**
 * 三枚自己設計的紋章，100x100，單色（currentColor）。
 * 高専：翻開的書與一張符。魔虛羅：三段錯開的轉環。宿儺：一刀切開的雙面。
 */
const BODY: Record<FactionId, string> = {
  kosen: `
    <path d="M50 4 L90 27 V73 L50 96 L10 73 V27Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
    <path d="M20 58 C30 52 41 53 50 60 C59 53 70 52 80 58 V76 C70 70 59 71 50 78 C41 71 30 70 20 76Z" fill="currentColor"/>
    <path d="M41 16 H59 V49 L50 55 L41 49Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
    <path d="M46 25 H54 M46 32 H54 M50 25 V43" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  mahoraga: `
    <g fill="none" stroke="currentColor" stroke-linecap="butt">
      <path d="M50 7 A43 43 0 1 1 13 28.5" stroke-width="7"/>
      <path d="M73.4 36.5 A27 27 0 1 1 50 23" stroke-width="7"/>
      <path d="M38.3 56.8 A13.5 13.5 0 1 1 50 63.5" stroke-width="7"/>
    </g>
    <path d="M22 8 L31 24 L13 24Z" fill="currentColor"/>`,
  sukuna: `
    <path d="M55 5 C82 8 95 28 93 50 C91 74 76 91 57 95 L61 66 C67 61 69 54 66 48 L57 42Z" fill="currentColor"/>
    <path d="M43 7 C18 11 6 30 7 52 C9 75 24 91 45 95 L49 64 C40 62 34 56 35 49 L46 43Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
    <path d="M73 38 L84 34 M16 40 L27 38 M18 70 C24 76 30 76 36 72" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M58 -2 L44 102" stroke="currentColor" stroke-width="2.4"/>`,
};

export function crestSvg(id: FactionId, className = 'crest'): string {
  return `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${BODY[id]}</svg>`;
}

/** 放進別的 SVG 裡用，尺寸就是 100x100，不會被外層撐大 */
export function crestGroup(id: FactionId): string {
  return `<g>${BODY[id]}</g>`;
}

/** 給 Canvas 用的獨立 SVG，顏色直接寫死 */
export function crestImageSvg(id: FactionId, color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100">${BODY[id].replaceAll('currentColor', color)}</svg>`;
}
