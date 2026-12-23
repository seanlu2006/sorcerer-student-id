import { intentUrl } from './shareText.ts';

export type ShareResult =
  /** 手機分享選單 */
  | { kind: 'sheet' }
  | { kind: 'cancelled' }
  /** 桌機：圖片進剪貼簿，X 發文視窗打開 */
  | { kind: 'copied'; blocked: boolean; url: string }
  /** 不能寫剪貼簿，改成下載 */
  | { kind: 'saved'; blocked: boolean; url: string };

export function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * X 的發文網址只能帶文字、不能帶圖。
 * 手機用系統分享選單，圖和文字一起交給 X。桌機先把圖放進剪貼簿，再開發文視窗讓玩家貼上。
 * blob 要先準備好才呼叫，不然使用者點擊的授權會過期。
 */
export async function shareToX(blob: Blob, text: string, filename: string): Promise<ShareResult> {
  const file = new File([blob], filename, { type: 'image/png' });
  const payload = { files: [file], text };
  const touch = window.matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.(payload)) {
    try {
      await navigator.share(payload);
      return { kind: 'sheet' };
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return { kind: 'cancelled' };
      // 其他錯誤就往下走桌機流程
    }
  }

  let copied = false;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    copied = true;
  } catch {
    download(blob, filename);
  }
  const url = intentUrl(text);
  const popup = window.open(url, '_blank');
  if (popup) popup.opener = null;
  return { kind: copied ? 'copied' : 'saved', blocked: popup === null, url };
}
