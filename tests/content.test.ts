import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { crestImageSvg } from '../src/art/crests.ts';
import { portraitSvg } from '../src/art/portraits.ts';
import { sceneSvg } from '../src/art/scenes.ts';
import { BLESSINGS_PER_GRADE, FACTIONS, GRADES, ROSTER } from '../src/data/game.ts';
import { DISPLAY_EXTRA, isDisplayKey } from '../src/i18n/displayKeys.ts';
import { LANGS, TABLES, detectLang, translate, type Key } from '../src/i18n/index.ts';
import { X_LIMIT, weightedLength } from '../src/lib/shareText.ts';

const keys = Object.keys(TABLES.zh) as Key[];

describe('三語文案', () => {
  it('三種語言的鍵一樣多，沒有空字串', () => {
    for (const lang of LANGS) {
      expect(Object.keys(TABLES[lang]).sort()).toEqual([...keys].sort());
      for (const k of keys) expect(TABLES[lang][k].trim(), `${lang} ${k}`).not.toBe('');
    }
  });
  it('變數名稱三語一致', () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const k of keys) for (const lang of LANGS) expect(vars(TABLES[lang][k]), `${lang} ${k}`).toEqual(vars(TABLES.zh[k]));
  });
  it('每位術師有名字、介紹、台詞；每個等級有評語', () => {
    for (const f of FACTIONS) for (const id of ROSTER[f]) for (const part of ['name', 'title', 'intro', 'quote', 'bye']) expect(keys).toContain(`s.${id}.${part}`);
    for (const g of GRADES) for (let i = 0; i < BLESSINGS_PER_GRADE; i++) expect(keys).toContain(`b.${g.id}.${i}`);
  });
  it('英文版沒有混進中日文（證件上的「高専」除外）', () => {
    for (const k of keys) expect(TABLES.en[k].replace('高専', ''), k).not.toMatch(/[぀-ヿ一-鿿]/);
  });
  it('依瀏覽器語言挑選，都不支援就用英文', () => {
    expect(detectLang(['ja-JP', 'en'])).toBe('ja');
    expect(detectLang(['fr-FR', 'en-GB'])).toBe('en');
    expect(detectLang(['zh-CN'])).toBe('zh');
    expect(detectLang(['ko-KR'])).toBe('en');
    expect(detectLang([])).toBe('en');
  });
  it('所有組合的分享文字加上網址都在 X 的 280 字內', () => {
    for (const lang of LANGS) for (const f of FACTIONS) for (const id of ROSTER[f]) for (const g of GRADES) for (let i = 0; i < BLESSINGS_PER_GRADE; i++) {
      const text = translate(lang, 'share.text', {
        faction: translate(lang, `f.${f}.name`), grade: translate(lang, `g.${g.id}`),
        sorcerer: translate(lang, `s.${id}.name`), blessing: translate(lang, `b.${g.id}.${i}` as Key),
      });
      expect(weightedLength(`${text}\nhttps://example.com/`), text).toBeLessThanOrEqual(X_LIMIT);
    }
  });
});

describe('字體子集', () => {
  // 改了展示文案卻忘記跑 npm run fonts，這裡會擋下來
  it.each([['tc', ['zh', 'en']], ['jp', ['ja']]] as const)('%s 蓋到所有展示文字', (file, langs) => {
    const css = readFileSync(`src/fonts/${file}.css`, 'utf8');
    const have = new Set([...css.matchAll(/unicode-range:([^}]+)\}/g)].flatMap((m) => (m[1] ?? '').split(',').map((r) => parseInt(r.replace('U+', ''), 16))));
    const text = langs.flatMap((l) => keys.filter(isDisplayKey).map((k) => TABLES[l][k])).join('') + DISPLAY_EXTRA;
    expect([...new Set(text)].filter((c) => !have.has(c.codePointAt(0) ?? 0))).toEqual([]);
  });
});

describe('程式繪圖', () => {
  const parse = (svg: string) => new DOMParser().parseFromString(svg, 'image/svg+xml');
  it('立繪、紋章、場景都是合法 SVG，沒有外部資源', () => {
    const all = [
      ...FACTIONS.flatMap((f) => ROSTER[f].flatMap((id) => [portraitSvg(f, id), portraitSvg(f, id, true)])),
      ...FACTIONS.flatMap((f) => [crestImageSvg(f, '#123456'), sceneSvg(f)]),
    ];
    for (const svg of all) {
      expect(parse(svg).querySelector('parsererror')).toBeNull();
      expect(svg).not.toMatch(/NaN|undefined|href=|<image/);
    }
    expect(new Set(all).size).toBe(all.length);
  });
});
