// 從 Fontsource 的切片裡只挑出展示文字會用到的字，做成很小的子集。
// 來源字體：WDXL Lubrifont TC / JP N，SIL OFL 1.1，授權全文在 public/licenses/。
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';
import { TABLES } from '../src/i18n/index.ts';
import { DISPLAY_EXTRA, isDisplayKey } from '../src/i18n/displayKeys.ts';

const FONTS = [
  { pkg: 'wdxl-lubrifont-tc', family: 'Lubrifont TC', langs: ['zh', 'en'] },
  { pkg: 'wdxl-lubrifont-jp-n', family: 'Lubrifont JP', langs: ['ja'] },
];

function inRange(code, spec) {
  return spec.split(',').some((part) => {
    const [from, to = from] = part.replace('U+', '').split('-').map((h) => parseInt(h, 16));
    return code >= from && code <= to;
  });
}

let css = '/* 由 npm run fonts 產生，不要手改。WDXL Lubrifont，SIL OFL 1.1，見 public/licenses/ */\n';
mkdirSync('public/licenses', { recursive: true });

for (const { pkg, family, langs } of FONTS) {
  const root = `node_modules/@fontsource/${pkg}`;
  const slices = Object.entries(JSON.parse(readFileSync(`${root}/unicode.json`, 'utf8')));
  const text = langs.flatMap((l) => Object.entries(TABLES[l]).filter(([k]) => isDisplayKey(k)).map(([, v]) => v)).join('') + DISPLAY_EXTRA;
  const wanted = new Set([...text].map((c) => c.codePointAt(0)));
  let bytes = 0;
  let count = 0;
  for (const [name, spec] of slices) {
    const codes = [...wanted].filter((c) => inRange(c, spec));
    if (codes.length === 0) continue;
    codes.forEach((c) => wanted.delete(c));
    const file = `${root}/files/${pkg}-${name.replace(/[[\]]/g, '')}-400-normal.woff2`;
    const out = await subsetFont(readFileSync(file), String.fromCodePoint(...codes), { targetFormat: 'woff2' });
    bytes += out.length;
    count += codes.length;
    const range = codes.sort((a, b) => a - b).map((c) => `U+${c.toString(16)}`).join(',');
    css += `@font-face{font-family:'${family}';font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${out.toString('base64')}) format('woff2');unicode-range:${range}}\n`;
  }
  copyFileSync(`${root}/LICENSE`, `public/licenses/${pkg}-OFL.txt`);
  console.log(`${family}: ${count} glyphs, ${(bytes / 1024).toFixed(1)} KB, missing: ${[...wanted].map((c) => String.fromCodePoint(c)).join('') || 'none'}`);
}
writeFileSync('src/fonts/fonts.css', css);
console.log(`fonts.css ${(css.length / 1024).toFixed(1)} KB`);
