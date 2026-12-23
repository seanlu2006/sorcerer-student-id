import type { Key } from './zh.ts';

/** 用展示字體（WDXL Lubrifont）顯示的文案。改這裡或改這些字串後，要重跑 npm run fonts。 */
export function isDisplayKey(key: Key): boolean {
  return (
    /^(app\.title|step\.|faction\.title|f\.\w+\.name|g\.|card\.|lic\.(title|done|issue|issuing|share|download|fetch|restart|edit)$)/.test(key) ||
    /^s\.\w+\.(name|title)$/.test(key) ||
    /^(draw|grade)\.(\w+\.title|title|start|busy|nth|next|again|skip|forward|changeFaction|doc)$/.test(key) ||
    key === 'share.open'
  );
}

/** 除了文案以外，日期、證號、帳號也會用到的字 */
export const DISPLAY_EXTRA =
  ' !"#%&\'()+,-./0123456789:;?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]_abcdefghijklmnopqrstuvwxyz年月日回第次「」、。・，ー印公';
