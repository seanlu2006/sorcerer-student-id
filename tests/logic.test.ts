import { describe, expect, it } from 'vitest';
import { FACTIONS, GRADES, ROSTER } from '../src/data/game.ts';
import type { GradeId } from '../src/data/types.ts';
import { drawBlessing, drawGrade, drawSorcerer } from '../src/lib/draw.ts';
import { parseHandle } from '../src/lib/handle.ts';
import { formatDate, makeSerial } from '../src/lib/serial.ts';
import { intentUrl, publicUrl, weightedLength } from '../src/lib/shareText.ts';
import { wrapText } from '../src/lib/wrap.ts';
import { INITIAL, loadState, reduce, saveState, type GameState } from '../src/state.ts';

describe('抽選', () => {
  it('每個陣營的每一位都抽得到，而且不會抽到別的陣營', () => {
    for (const f of FACTIONS) {
      const seen = new Set(Array.from({ length: 100 }, (_, i) => drawSorcerer(f, () => i / 100)));
      expect([...seen].sort()).toEqual([...ROSTER[f]].sort());
    }
  });
  it('重抽一定換人', () => {
    for (const f of FACTIONS) for (const id of ROSTER[f]) for (let i = 0; i < 20; i++) expect(drawSorcerer(f, () => i / 20, id)).not.toBe(id);
  });
  it('等級機率和設定的權重一致，總和 100', () => {
    expect(GRADES.reduce((n, g) => n + g.weight, 0)).toBe(100);
    const count = new Map<GradeId, number>();
    for (let i = 0; i < 10_000; i++) {
      const g = drawGrade(() => (i + 0.5) / 10_000);
      count.set(g, (count.get(g) ?? 0) + 1);
    }
    for (const g of GRADES) expect(count.get(g.id)).toBe(g.weight * 100);
  });
  it('亂數在邊界也不會出錯', () => {
    for (const v of [0, 0.999999999, 1]) {
      expect(GRADES.map((g) => g.id)).toContain(drawGrade(() => v));
      expect(ROSTER.kosen).toContain(drawSorcerer('kosen', () => v));
      expect([0, 1, 2]).toContain(drawBlessing(() => v));
    }
  });
});

describe('X 帳號', () => {
  it.each([
    ['github', 'github'], ['@github', 'github'], [' ＠github ', 'github'], ['x.com/github', 'github'],
    ['https://twitter.com/github?s=20', 'github'], ['https://x.com/github/status/123', 'github'], ['A_1', 'A_1'],
  ])('%s → %s', (input, out) => expect(parseHandle(input)).toBe(out));
  it.each(['', '@', 'has space', 'way_too_long_handle', '中文帳號', '../etc', 'a/b', 'https://example.com/github'])('拒絕 %s', (input) =>
    expect(parseHandle(input)).toBeNull());
});

describe('證號與日期', () => {
  const at = new Date(2026, 11, 23, 15).getTime();
  it('格式固定，同樣的資料得到同樣的號碼', () => {
    const a = makeSerial('kosen', at, 'x');
    expect(a).toMatch(/^K26-\d{3}-\d{3}$/);
    expect(makeSerial('kosen', at, 'x')).toBe(a);
    expect(makeSerial('kosen', at, 'y')).not.toBe(a);
    expect(makeSerial('sukuna', at, 'x')).toMatch(/^S26-/);
  });
  it('日期跟著語言', () => {
    expect(formatDate(at, 'zh')).toBe('2026年12月23日');
    expect(formatDate(at, 'ja')).toBe('2026年12月23日');
    expect(formatDate(at, 'en')).toBe('23 Dec 2026');
  });
});

describe('斷行', () => {
  const measure = (s: string) => [...s].length;
  it('標點不落在行首，字也不會掉', () => {
    const text = '一二三四五，六七八九十。甲乙丙丁';
    const lines = wrapText(text, 5, measure);
    expect(lines.join('')).toBe(text);
    for (const l of lines) expect(l).not.toMatch(/^[，。]/);
  });
  it('開引號不落在行尾', () => {
    for (const l of wrapText('甲乙丙丁「戊己庚」辛', 5, measure)) expect(l).not.toMatch(/「$/);
  });
  it('英文不切斷單字', () => {
    expect(wrapText('Bring water and snacks', 11, measure)).toEqual(['Bring water', 'and snacks']);
  });
});

describe('分享', () => {
  it('中日文算 2、網址算 23', () => {
    expect(weightedLength('abc')).toBe(3);
    expect(weightedLength('中文')).toBe(4);
    expect(weightedLength('a https://example.com/very/long/path')).toBe(25);
  });
  it('intent 網址有正確編碼', () => {
    const text = '一級，搭檔\n#術師學生證 & more';
    expect(new URL(intentUrl(text)).searchParams.get('text')).toBe(text);
  });
  it('本機網址不會被放進分享文字', () => {
    const at = (href: string) => publicUrl(new URL(href));
    expect(at('http://localhost:4173/')).toBe('');
    expect(at('https://192.168.0.5/')).toBe('');
    expect(at('https://example.com/id/?a=1#x')).toBe('https://example.com/id/');
  });
});

describe('流程狀態', () => {
  const run = (...actions: Parameters<typeof reduce>[1][]) => actions.reduce<GameState>(reduce, { ...INITIAL });
  it('順序固定：陣營 → 術師 → 等級 → 學生證', () => {
    let s = run({ type: 'next' });
    expect(s.step).toBe('faction');
    s = reduce(s, { type: 'chooseFaction', faction: 'mahoraga' });
    expect(reduce(s, { type: 'next' }).step).toBe('sorcerer');
    s = reduce(s, { type: 'sorcererDrawn', sorcerer: 'saku' });
    s = reduce(s, { type: 'next' });
    expect(s.step).toBe('grade');
    expect(reduce(s, { type: 'next' }).step).toBe('grade');
    s = reduce(s, { type: 'gradeDrawn', grade: 'g4', blessing: 1 });
    s = reduce(s, { type: 'next' });
    expect(s.step).toBe('license');
  });
  it('不收別的陣營的術師', () => {
    const s = run({ type: 'chooseFaction', faction: 'kosen' }, { type: 'sorcererDrawn', sorcerer: 'toki' });
    expect(s.sorcerer).toBeNull();
  });
  it('重抽會計次，抽到同級會記下來', () => {
    const s = run(
      { type: 'chooseFaction', faction: 'kosen' }, { type: 'sorcererDrawn', sorcerer: 'mio' }, { type: 'sorcererDrawn', sorcerer: 'shiho' },
      { type: 'next' }, { type: 'gradeDrawn', grade: 'g2', blessing: 0 }, { type: 'gradeDrawn', grade: 'g2', blessing: 1 },
    );
    expect([s.sorcererDraws, s.gradeDraws, s.sameGrade]).toEqual([2, 2, true]);
  });
  it('重玩會留下帳號資料，清掉抽選結果', () => {
    const s = reduce(run({ type: 'chooseFaction', faction: 'kosen' }, { type: 'profile', name: '甲', handle: 'a' }, { type: 'photo', avatar: 'data:x', from: 'a' }), { type: 'restart' });
    expect(s).toMatchObject({ step: 'faction', faction: null, name: '甲', handle: 'a', avatar: 'data:x', avatarFrom: 'a' });
  });
  it('存檔讀得回來，壞掉的存檔會重新開始', () => {
    const s = run({ type: 'chooseFaction', faction: 'sukuna' }, { type: 'sorcererDrawn', sorcerer: 'go' });
    saveState(s);
    expect(loadState()).toEqual(s);
    for (const bad of ['{', 'null', '{"step":"license"}', '{"step":"nope"}', '{"step":"grade","faction":"kosen","sorcerer":"go"}']) {
      sessionStorage.setItem('sorcerer-id/v1', bad);
      expect(loadState()).toEqual(INITIAL);
    }
  });
});
