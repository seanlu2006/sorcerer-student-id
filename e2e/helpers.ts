import { expect, type Page } from '@playwright/test';
import { deflateSync } from 'node:zlib';

/** 收集 console 錯誤與未捕捉例外，測試最後要是空的 */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

function crc(buf: Buffer): number {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
}
/** 程式產生的測試頭貼：橘底、深色圓臉。不用任何真人照片。 */
export function testAvatar(size = 240): Buffer {
  const rows: Buffer[] = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let x = 0; x < size; x++) {
      const [dx, dy] = [(x - size / 2) / size, (y - size / 2) / size];
      const eye = Math.hypot(Math.abs(dx) - 0.12, dy + 0.04) < 0.035;
      const smile = Math.abs(Math.hypot(dx, dy - 0.02) - 0.17) < 0.016 && dy > 0.08;
      const face = Math.hypot(dx, dy) < 0.34;
      const c = eye || smile ? [255, 241, 230] : face ? [36, 52, 71] : [244, 150, 60];
      row.set(c, 1 + x * 3);
    }
    rows.push(row);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0)),
  ]);
}

export const AVATAR = '**/unavatar.io/**';
export async function mockAvatar(page: Page, status = 200): Promise<string[]> {
  const asked: string[] = [];
  await page.route(AVATAR, (route) => {
    asked.push(route.request().url());
    return route.fulfill({
      status,
      headers: { 'access-control-allow-origin': '*', 'content-type': 'image/png' },
      body: status === 200 ? testAvatar() : '',
    });
  });
  return asked;
}

export function pngSize(buf: Buffer): [number, number] {
  expect(buf.subarray(1, 4).toString()).toBe('PNG');
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

export const id = (page: Page, testId: string) => page.getByTestId(testId);

export async function chooseFaction(page: Page, faction: string): Promise<void> {
  await page.locator(`.side[data-faction="${faction}"]`).click();
  await expect(id(page, 'draw-sorcerer')).toBeVisible();
}

/** 快速走到學生證，演出直接跳過。給不是在測演出的案例用。 */
export async function quickToLicense(page: Page, faction = 'kosen'): Promise<void> {
  await chooseFaction(page, faction);
  await id(page, 'draw-sorcerer').click();
  await id(page, 'skip').click();
  await id(page, 'to-grade').click();
  await id(page, 'draw-grade').click();
  await id(page, 'skip').click();
  await id(page, 'to-license').click();
  await expect(id(page, 'license-card')).toBeVisible();
}

/** 按住某個按鈕一段時間 */
export async function press(page: Page, testId: string, ms: number): Promise<void> {
  const target = id(page, testId);
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error(`no box: ${testId}`);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}
