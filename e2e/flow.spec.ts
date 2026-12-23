import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { chooseFaction, id, mockAvatar, pngSize, watchErrors } from './helpers.ts';

interface Shared {
  text: string;
  files: { name: string; type: string; size: number }[];
}

/** 三個陣營各配一種起始語言；roll 只決定等級，讓截圖涵蓋低、中、高等級 */
const RUNS = [
  { faction: 'kosen', locale: 'zh-TW', html: 'zh-Hant', title: '高専術師學生證', grade: '特級', roll: 0.99, tag: '#術師學生證' },
  { faction: 'mahoraga', locale: 'en-US', html: 'en', title: 'Kosen Sorcerer ID', grade: 'Grade 4', roll: 0.05, tag: '#SorcererStudentID' },
  { faction: 'sukuna', locale: 'ja-JP', html: 'ja', title: '高専術師学生証', grade: '一級', roll: 0.9, tag: '#術師学生証' },
] as const;

async function cardPixels(page: Page): Promise<string> {
  return id(page, 'license-card').evaluate((c) => (c as HTMLCanvasElement).toDataURL().slice(-4000));
}

for (const run of RUNS) {
  test.describe(run.faction, () => {
    test.use({ locale: run.locale });

    test(`完整流程（${run.locale}）`, async ({ page, context, browserName }, info) => {
      const mobile = info.project.name.startsWith('mobile');
      const shoot = async (name: string) => {
        if (browserName !== 'chromium') return;
        await page.screenshot({ path: `screenshots/${mobile ? 'mobile' : 'desktop'}-${name}.png` });
      };
      const errors = watchErrors(page);
      const asked = await mockAvatar(page);
      await context.route('https://x.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<title>X</title>' }));
      if (mobile) {
        await page.addInitScript(() => {
          const w = window as unknown as { shared: unknown[] };
          w.shared = [];
          navigator.canShare = () => true;
          navigator.share = async (d) => {
            w.shared.push({ text: d?.text, files: d?.files?.map((f) => ({ name: f.name, type: f.type, size: f.size })) });
          };
        });
      } else {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      }

      // 1 選陣營
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('lang', run.html);
      await expect(page).toHaveTitle(run.title);
      await expect(page.locator('.side')).toHaveCount(3);
      await expect(page.locator('footer')).toBeVisible();
      await page.waitForTimeout(500);
      if (run.faction === 'kosen') await shoot('1-factions');
      await chooseFaction(page, run.faction);
      await expect(page.locator('.steps [data-step="sorcerer"]')).toHaveAttribute('aria-current', 'step');

      // 2 抽術師：不跳過，把演出跑完
      await page.waitForTimeout(700);
      await id(page, 'draw-sorcerer').click();
      await page.waitForTimeout(1200);
      await shoot(`2-${run.faction}-summon-a-charge`);
      await expect(id(page, 'skip')).toBeVisible();
      await page.waitForTimeout({ kosen: 1650, mahoraga: 1900, sukuna: 700 }[run.faction]);
      await shoot(`2-${run.faction}-summon-b-reveal`);
      await expect(id(page, 'sorcerer-name')).toBeVisible({ timeout: 10_000 });
      await expect(id(page, 'sorcerer-name')).toBeFocused();
      await expect(page.locator('.intro')).not.toBeEmpty();
      await expect(page.locator('blockquote')).not.toBeEmpty();
      await page.waitForTimeout(1200);
      await shoot(`2-${run.faction}-summon-c-result`);
      const partner = await id(page, 'sorcerer-name').innerText();

      // 3 抽等級：一樣跑完整演出，跟上一步是不同的演出
      await id(page, 'to-grade').click();
      await expect(id(page, 'draw-grade')).toBeVisible();
      await expect(page.locator('.env')).toBeVisible();
      await page.waitForTimeout(600);
      await page.evaluate((roll) => {
        const real = Math.random;
        Math.random = () => roll;
        Object.assign(window, { restoreRandom: () => { Math.random = real; } });
      }, run.roll);
      await id(page, 'draw-grade').click();
      await page.waitForTimeout(1000);
      await shoot(`3-${run.faction}-grade-a-seal`);
      await expect(id(page, 'skip')).toBeVisible();
      await page.evaluate(() => (window as unknown as { restoreRandom: () => void }).restoreRandom());
      await page.waitForTimeout(1500);
      await shoot(`3-${run.faction}-grade-b-letter`);
      await expect(id(page, 'grade-name')).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(700);
      await shoot(`3-${run.faction}-grade-c-stamp`);
      await expect(id(page, 'grade-name')).toHaveText(run.grade);
      await expect(id(page, 'blessing')).not.toBeEmpty();

      // 4 學生證
      await id(page, 'to-license').click();
      await expect(id(page, 'license-card')).toBeVisible();
      await page.locator('#handle').fill('@demo_student');
      await page.locator('#name').fill('七海 測試');
      await id(page, 'fetch-avatar').click();
      await expect(id(page, 'photo-status')).toHaveAttribute('data-kind', 'ok');
      expect(asked).toEqual(['https://unavatar.io/x/demo_student?fallback=false']);
      await page.waitForTimeout(900);
      await shoot(`4-${run.faction}-license-a-form`);
      await id(page, 'issue').click();
      await expect(id(page, 'issued')).toBeVisible();
      await expect(id(page, 'share')).toBeEnabled();
      const label = (await id(page, 'license-card').getAttribute('aria-label')) ?? '';
      expect(label).toContain('七海 測試');
      expect(label).toContain('@demo_student');
      expect(label).toContain(partner);
      expect(label).toContain(run.grade);
      expect(label).toMatch(/[KMS]\d{2}-\d{3}-\d{3}/);
      await page.waitForTimeout(2100);
      await shoot(`4-${run.faction}-license-b-issued`);

      // 三種語言：介面和證件一起換，證號不變
      const serial = /[KMS]\d{2}-\d{3}-\d{3}/.exec(label)?.[0] ?? '';
      const looks = new Set<string>();
      for (const [lang, html, button] of [['en', 'en', 'Share on X'], ['ja', 'ja', 'Xで共有'], ['zh', 'zh-Hant', '分享到 X']] as const) {
        await page.locator(`.langs [data-lang="${lang}"]`).click();
        await expect(page.locator('html')).toHaveAttribute('lang', html);
        await expect(id(page, 'share')).toHaveText(button);
        await expect(id(page, 'license-card')).toHaveAttribute('data-lang', lang);
        await expect(id(page, 'license-card')).toHaveAttribute('aria-label', new RegExp(serial));
        await expect(id(page, 'share')).toBeEnabled();
        looks.add(await cardPixels(page));
        if (run.faction === 'kosen') await shoot(`5-language-${lang}`);
      }
      expect(looks.size).toBe(3);
      await page.locator(`.langs [data-lang="${{ 'zh-Hant': 'zh', en: 'en', ja: 'ja' }[run.html]}"]`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', run.html);
      await expect(id(page, 'share')).toBeEnabled();

      // 下載
      const [file] = await Promise.all([page.waitForEvent('download'), id(page, 'download').click()]);
      expect(file.suggestedFilename()).toBe(`sorcerer-id-${serial}.png`);
      const png = readFileSync(await file.path());
      expect(pngSize(png)).toEqual([1200, 1600]);
      expect(png.length).toBeGreaterThan(100_000);
      expect(png.length).toBeLessThan(5_000_000);
      if (!mobile) await file.saveAs(`screenshots/card-${run.faction}.png`);

      // 分享
      if (mobile) {
        await id(page, 'share').click();
        await expect(id(page, 'share-status')).not.toBeEmpty();
        const shared = await page.evaluate(() => (window as unknown as { shared: Shared[] }).shared);
        expect(shared).toHaveLength(1);
        expect(shared[0]?.files).toEqual([{ name: `sorcerer-id-${serial}.png`, type: 'image/png', size: png.length }]);
        expect(shared[0]?.text).toContain(run.tag);
        expect(shared[0]?.text).toContain(partner);
      } else {
        const [popup] = await Promise.all([context.waitForEvent('page'), id(page, 'share').click()]);
        await popup.waitForURL(/x\.com\/intent\/post/);
        const text = new URL(popup.url()).searchParams.get('text') ?? '';
        expect(text).toContain(run.grade);
        expect(text).toContain(partner);
        expect(text).toContain(run.tag);
        expect(text).not.toContain('localhost');
        await popup.close();
        const types = await page.evaluate(async () => (await navigator.clipboard.read()).flatMap((i) => i.types));
        expect(types).toContain('image/png');
      }

      expect(errors).toEqual([]);
    });
  });
}
