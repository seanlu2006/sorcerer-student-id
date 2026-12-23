import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { AVATAR, chooseFaction, id, mockAvatar, press, quickToLicense, testAvatar, watchErrors } from './helpers.ts';

test.use({ locale: 'zh-TW' });

test.describe('頭貼失敗的備援', () => {
  for (const [status, words] of [[404, '找不到這個帳號'], [429, '暫時不接受查詢']] as const) {
    test(`HTTP ${status}：說明原因，可以改用上傳`, async ({ page }) => {
      const errors = watchErrors(page);
      await mockAvatar(page, status);
      await page.goto('/');
      await quickToLicense(page);
      await page.locator('#handle').fill('nobody_here');
      await id(page, 'issue').click();
      await expect(id(page, 'photo-status')).toContainText(words);
      await expect(id(page, 'photo-status')).toHaveAttribute('data-kind', 'error');
      await expect(id(page, 'issued')).toHaveCount(0);

      await id(page, 'upload').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: testAvatar(300) });
      await expect(id(page, 'photo-status')).toContainText('照片貼好了');
      await id(page, 'issue').click();
      await expect(id(page, 'issued')).toBeVisible();
      // 瀏覽器自己會記一筆 HTTP 錯誤，這是刻意製造的；除此之外不能有別的
      expect(errors.filter((e) => !e.includes(`status of ${status}`))).toEqual([]);
    });
  }

  test('連不上服務：說明原因；再按一次可以不貼照片核發', async ({ page }) => {
    await page.route(AVATAR, (r) => r.abort());
    await page.goto('/');
    await quickToLicense(page);
    await page.locator('#handle').fill('someone');
    await id(page, 'issue').click();
    await expect(id(page, 'photo-status')).toContainText('連不上');
    await id(page, 'issue').click();
    await expect(id(page, 'issued')).toBeVisible();
  });

  test('帳號格式錯誤、上傳的檔案不是圖片', async ({ page }) => {
    const errors = watchErrors(page);
    const asked = await mockAvatar(page);
    await page.goto('/');
    await quickToLicense(page);
    await page.locator('#handle').fill('這不是帳號');
    await id(page, 'issue').click();
    await expect(id(page, 'photo-status')).toContainText('不像 X 帳號');
    await expect(page.locator('#handle')).toBeFocused();
    await id(page, 'upload').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('not an image') });
    await expect(id(page, 'photo-status')).toContainText('打不開');
    expect(asked).toEqual([]);
    expect(errors).toEqual([]);
  });
});

test('重玩時換了帳號，不會把上一個人的頭貼印上去', async ({ page }) => {
  const errors = watchErrors(page);
  const asked = await mockAvatar(page);
  await page.goto('/');
  await quickToLicense(page);
  await page.locator('#handle').fill('first_one');
  await id(page, 'issue').click();
  await expect(id(page, 'issued')).toBeVisible();
  await id(page, 'restart').click();
  await quickToLicense(page, 'sukuna');
  await page.reload();
  await expect(page.locator('#handle')).toHaveValue('@first_one');
  await page.locator('#handle').fill('second_one');
  await id(page, 'issue').click();
  await expect(id(page, 'issued')).toBeVisible();
  expect(asked.map((u) => new URL(u).pathname)).toEqual(['/x/first_one', '/x/second_one']);
  expect(errors).toEqual([]);
});

test('重抽要按住：輕點不算，按到底才會道別再召喚', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await chooseFaction(page, 'sukuna');
  await id(page, 'draw-sorcerer').click();
  await id(page, 'skip').click();
  const first = await id(page, 'sorcerer-name').innerText();
  await press(page, 'redraw-sorcerer', 150);
  await page.waitForTimeout(700);
  await expect(id(page, 'sorcerer-name')).toHaveText(first);

  await press(page, 'redraw-sorcerer', 1500);
  await expect(id(page, 'farewell')).toBeVisible();
  await expect(id(page, 'draw-sorcerer')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.nth')).toHaveText('第 2 次召喚');
  await id(page, 'draw-sorcerer').click();
  await id(page, 'skip').click();
  await expect(id(page, 'sorcerer-name')).not.toHaveText(first);

  await id(page, 'to-grade').click();
  await id(page, 'draw-grade').click();
  await id(page, 'skip').click();
  await expect(id(page, 'grade-name')).toBeVisible();
  await press(page, 'redraw-grade', 1500);
  await expect(id(page, 'draw-grade')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.nth')).toHaveText('第 2 次鑑定');
  expect(errors).toEqual([]);
});

test('減少動態：不播演出、沒有粒子，流程照樣走得完', async ({ page }) => {
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockAvatar(page);
  await page.goto('/');
  await chooseFaction(page, 'mahoraga');
  await id(page, 'draw-sorcerer').click();
  await expect(id(page, 'sorcerer-name')).toBeVisible({ timeout: 4000 });
  const painted = await page.locator('canvas.fx').evaluate((c) => {
    const el = c as HTMLCanvasElement;
    return el.getContext('2d')?.getImageData(0, 0, el.width, el.height).data.some((v) => v !== 0);
  });
  expect(painted).toBe(false);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
  await id(page, 'to-grade').click();
  await id(page, 'draw-grade').click();
  await expect(id(page, 'grade-name')).toBeVisible({ timeout: 4000 });
  await id(page, 'to-license').click();
  await id(page, 'issue').click();
  await expect(id(page, 'issued')).toBeVisible();
  expect(errors).toEqual([]);
});

test('只用鍵盤也能玩完', async ({ page, isMobile }) => {
  test.skip(isMobile, '手機沒有實體鍵盤');
  const errors = watchErrors(page);
  await page.goto('/');
  await page.locator('.side').first().focus();
  await page.keyboard.press('Enter');
  await id(page, 'draw-sorcerer').focus();
  await page.keyboard.press('Enter');
  await id(page, 'skip').focus();
  await page.keyboard.press('Enter');
  await id(page, 'to-grade').focus();
  await page.keyboard.press('Enter');
  await id(page, 'draw-grade').focus();
  await page.keyboard.press('Space');
  await id(page, 'skip').focus();
  await page.keyboard.press('Enter');
  await id(page, 'to-license').focus();
  await page.keyboard.press('Enter');
  await page.locator('#name').fill('鍵盤玩家');
  await page.keyboard.press('Enter');
  await expect(id(page, 'issued')).toBeVisible();
  expect(errors).toEqual([]);
});

test('重新整理不會弄丟抽好的結果；演出途中切語言不會中斷', async ({ page }) => {
  const errors = watchErrors(page);
  await mockAvatar(page);
  await page.goto('/');
  await chooseFaction(page, 'kosen');
  await id(page, 'draw-sorcerer').click();
  await expect(id(page, 'skip')).toBeVisible();
  await page.locator('.langs [data-lang="en"]').click();
  await expect(id(page, 'skip')).toHaveText('Show me now');
  await expect(id(page, 'sorcerer-name')).toBeVisible({ timeout: 8000 });
  const name = await id(page, 'sorcerer-name').innerText();
  await page.reload();
  await expect(id(page, 'sorcerer-name')).toHaveText(name);
  await id(page, 'to-grade').click();
  await id(page, 'draw-grade').click();
  await id(page, 'skip').click();
  await id(page, 'to-license').click();
  await page.locator('#handle').fill('keeper');
  await id(page, 'issue').click();
  await expect(id(page, 'issued')).toBeVisible();
  const label = await id(page, 'license-card').getAttribute('aria-label');
  await page.reload();
  await expect(id(page, 'license-card')).toHaveAttribute('aria-label', label ?? '');
  await expect(id(page, 'share')).toBeEnabled();
  expect(errors).toEqual([]);
});

for (const faction of ['kosen', 'mahoraga', 'sukuna']) {
  test(`無障礙與版面：${faction}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mockAvatar(page);
    const check = async (where: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(violations.map((v) => `${where} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${where} 水平捲動`).toBeLessThanOrEqual(0);
    };
    await page.goto('/');
    await check('選陣營');
    await chooseFaction(page, faction);
    await check('抽術師');
    await id(page, 'draw-sorcerer').click();
    await expect(id(page, 'sorcerer-name')).toBeVisible();
    await check('術師結果');
    await id(page, 'to-grade').click();
    await check('鑑定書');
    await id(page, 'draw-grade').click();
    await expect(id(page, 'grade-name')).toBeVisible();
    await check('等級結果');
    await id(page, 'to-license').click();
    await page.locator('#handle').fill('bad handle');
    await id(page, 'fetch-avatar').click();
    await check('填資料');
    await page.locator('#handle').fill('');
    await id(page, 'issue').click();
    await expect(id(page, 'share')).toBeEnabled();
    await check('學生證');
  });
}
