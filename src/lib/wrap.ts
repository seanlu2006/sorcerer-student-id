/** 不能放在行首的標點 */
const NO_LINE_START = /^[，。、；：？！）」』】〉》…,.;:?!)\]'"’”ー々ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/;
/** 不能放在行尾的標點 */
const NO_LINE_END = /[（「『【〈《(['"‘“]$/;

/** 拆成不可再分的小段：拉丁字母整個單字一段，中日文一字一段。 */
function tokenize(text: string): string[] {
  return text.match(/[\p{Script=Latin}\p{N}'’\-@_.,!?;:"“”()]+\s*|\s+|./gu) ?? [];
}

/** 依寬度斷行，處理中日文避頭尾。measure 由呼叫端提供，所以不綁 Canvas。 */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const token of tokenize(text)) {
    if (line === '' || measure((line + token).trimEnd()) <= maxWidth) {
      line += token;
      continue;
    }
    if (NO_LINE_START.test(token)) {
      // 把前一個字一起帶到下一行，避免標點落在行首
      const chars = [...line];
      const carried = chars.pop() ?? '';
      if (chars.length > 0 && !/\s/.test(carried) && !/[\p{Script=Latin}\p{N}]/u.test(carried)) {
        lines.push(chars.join('').trimEnd());
        line = carried + token;
        continue;
      }
    }
    let next = token;
    while (NO_LINE_END.test(line) && line.length > 1) {
      next = line.slice(-1) + next;
      line = line.slice(0, -1);
    }
    lines.push(line.trimEnd());
    line = next.trimStart();
  }
  if (line.trim() !== '') lines.push(line.trimEnd());
  return lines;
}
