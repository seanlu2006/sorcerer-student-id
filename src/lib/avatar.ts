/**
 * 頭貼來源。
 * 瀏覽器不能直接讀 X 的資料，所以向 unavatar.io 查公開頭貼（它有開 CORS，Canvas 才能輸出 PNG）。
 * 失敗會分清楚原因，讓介面說得出為什麼，再改用上傳。
 */
export type AvatarError = 'notFound' | 'rate' | 'network' | 'image';

export class AvatarFailure extends Error {
  readonly reason: AvatarError;
  constructor(reason: AvatarError) {
    super(reason);
    this.reason = reason;
  }
}

const TIMEOUT = 12_000;
const SIZE = 512;

export function avatarUrl(handle: string): string {
  // fallback=false：查不到就回 404，不要塞一張預設圖給我們
  return `https://unavatar.io/x/${encodeURIComponent(handle)}?fallback=false`;
}

export async function fetchAvatar(handle: string, signal?: AbortSignal): Promise<string> {
  // 不用 AbortSignal.any：iOS 17.4 以前沒有
  const stop = new AbortController();
  const abort = () => stop.abort();
  const timer = setTimeout(abort, TIMEOUT);
  signal?.addEventListener('abort', abort, { once: true });
  try {
    const response = await fetch(avatarUrl(handle), {
      signal: stop.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (response.status === 404 || response.status === 400) throw new AvatarFailure('notFound');
    if (response.status === 429 || response.status === 403) throw new AvatarFailure('rate');
    if (!response.ok) throw new AvatarFailure('network');
    // 計時要涵蓋到圖片讀完，不然傳到一半卡住會永遠等下去
    return await squarePhoto(await response.blob());
  } catch (e) {
    // 服務給了打不開的圖，對玩家來說就是沒抓到，不是他選錯檔案
    if (e instanceof AvatarFailure && e.reason !== 'image') throw e;
    throw new AvatarFailure('network');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

/** 置中裁成正方形並縮到 512px。整段都在瀏覽器裡做。 */
export async function squarePhoto(blob: Blob): Promise<string> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url).catch(() => {
      throw new AvatarFailure('image');
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    if (side === 0) throw new AvatarFailure('image');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new AvatarFailure('image');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, SIZE, SIZE);
    return canvas.toDataURL('image/jpeg', 0.9);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image'));
    img.src = src;
  });
}
