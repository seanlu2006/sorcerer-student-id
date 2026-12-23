// 開發用：把 12 張立繪和 3 枚紋章排成一張總表，方便看圖。用法：node scripts/contact-sheet.mjs <輸出.png> [id,id]
import { chromium } from '@playwright/test';
import { portraitSvg, svgUrl } from '../src/art/portraits.ts';
import { crestImageSvg } from '../src/art/crests.ts';
import { ROSTER } from '../src/data/game.ts';

const [out = 'sheet.png', only] = process.argv.slice(2);
const pick = only?.split(',');
const all = Object.entries(ROSTER).flatMap(([f, ids]) => ids.map((id) => [f, id]));
const cards = all.filter(([, id]) => !pick || pick.includes(id));
const w = pick ? 480 : 300;
const html = `<body style="margin:0;display:grid;grid-template-columns:repeat(${Math.min(4, cards.length)},${w}px);gap:8px;background:#777">
${cards.map(([f, id]) => `<img width=${w} src="${svgUrl(portraitSvg(f, id))}">`).join('')}
${pick ? '' : Object.keys(ROSTER).map((f) => `<img width=200 src="${svgUrl(crestImageSvg(f, '#111'))}">`).join('')}</body>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Math.min(4, cards.length) * (w + 8), height: 900 } });
await page.setContent(html);
await page.waitForTimeout(400);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
