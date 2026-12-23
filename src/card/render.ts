import { crestImageSvg } from '../art/crests.ts';
import { portraitSvg, svgUrl } from '../art/portraits.ts';
import { sceneSvg } from '../art/scenes.ts';
import { gradeOf } from '../data/game.ts';
import type { FactionId, GradeId, Lang, SorcererId } from '../data/types.ts';
import { HTML_LANG, translate, type Key } from '../i18n/index.ts';
import { loadImage } from '../lib/avatar.ts';
import { DISPLAY_FAMILY, SYSTEM_STACK, loadFonts } from '../lib/fonts.ts';
import { formatDate } from '../lib/serial.ts';
import { wrapText } from '../lib/wrap.ts';
import { CARD, type CardTheme } from './theme.ts';

/** 證件本體 980x1360。分享圖 1200x1600，把證件掛在陣營場景前面。 */
export const CARD_W = 980;
export const CARD_H = 1360;
export const SHARE_W = 1200;
export const SHARE_H = 1600;

export interface LicenseData {
  lang: Lang;
  faction: FactionId;
  sorcerer: SorcererId;
  grade: GradeId;
  blessing: number;
  name: string;
  handle: string;
  avatar: string | null;
  serial: string | null;
  issuedAt: number | null;
}

const images = new Map<string, Promise<HTMLImageElement>>();
function cached(key: string, make: () => string): Promise<HTMLImageElement> {
  let hit = images.get(key);
  if (!hit) {
    hit = loadImage(svgUrl(make()));
    images.set(key, hit);
    // 失敗的不要留著，下次才有機會重來
    hit.catch(() => images.delete(key));
  }
  return hit;
}

type C = CanvasRenderingContext2D;
interface Fonts {
  display: string;
  body: string;
}

function surface(w: number, h: number, lang: Lang): { canvas: HTMLCanvasElement; ctx: C } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  // 同一個漢字在中文和日文的字形不同，Canvas 會看這個屬性
  canvas.lang = HTML_LANG[lang];
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  return { canvas, ctx };
}

function setFont(ctx: C, size: number, family: string, weight = 400): void {
  ctx.font = `${weight} ${size}px ${family}`;
}

/** 字太長就縮小，縮到下限還放不下就截斷加刪節號 */
function fitText(ctx: C, text: string, x: number, y: number, max: number, size: number, family: string, weight = 400, min = 24): void {
  let s = size;
  setFont(ctx, s, family, weight);
  while (s > min && ctx.measureText(text).width > max) {
    s -= 2;
    setFont(ctx, s, family, weight);
  }
  let out = text;
  while (out.length > 1 && ctx.measureText(out).width > max) out = `${[...out.replace(/…$/, '')].slice(0, -1).join('')}…`;
  ctx.fillText(out, x, y);
}

export function displayName(data: Pick<LicenseData, 'name' | 'handle' | 'lang'>): string {
  return data.name.trim() || data.handle || translate(data.lang, 'card.noname');
}

/** 畫證件本體 */
export async function renderCard(data: LicenseData): Promise<HTMLCanvasElement> {
  const { lang, faction } = data;
  const theme = CARD[faction];
  const tx = (key: Key) => translate(lang, key);
  await loadFonts(lang, tx(`s.${data.sorcerer}.name`) + tx(`g.${data.grade}`) + tx('card.school'));
  const [crestBand, crestSeal, crestMark, partner, photo] = await Promise.all([
    cached(`crest-${faction}-band`, () => crestImageSvg(faction, theme.bandInk)),
    cached(`crest-${faction}-seal`, () => crestImageSvg(faction, theme.seal)),
    cached(`crest-${faction}-mark`, () => crestImageSvg(faction, theme.pattern)),
    cached(`p-${data.sorcerer}`, () => portraitSvg(faction, data.sorcerer)),
    data.avatar ? loadImage(data.avatar).catch(() => null) : Promise.resolve(null),
  ]);

  const { canvas, ctx } = surface(CARD_W, CARD_H, lang);
  const fonts: Fonts = { display: `${DISPLAY_FAMILY[lang]},${SYSTEM_STACK[lang]}`, body: SYSTEM_STACK[lang] };
  const { tier } = gradeOf(data.grade);

  ctx.beginPath();
  ctx.roundRect(0, 0, CARD_W, CARD_H, 40);
  ctx.clip();
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  guilloche(ctx, theme, data.serial ?? 'draft');
  ctx.globalAlpha = 0.28;
  ctx.drawImage(crestMark, 520, 860, 520, 520);
  ctx.globalAlpha = 1;

  band(ctx, theme, fonts, tx, crestBand);
  photoBox(ctx, theme, fonts, tx, photo, crestMark);

  const label = (key: Key, x: number, y: number) => {
    ctx.fillStyle = theme.label;
    fitText(ctx, tx(key), x, y, 440, 28, fonts.body, 600);
  };
  const rule = (x: number, y: number, w: number) => {
    ctx.fillStyle = theme.rule;
    ctx.fillRect(x, y, w, 3);
  };

  // 右欄：姓名、帳號、陣營
  const rx = 470;
  const rw = CARD_W - 56 - rx;
  label('card.name', rx, 282);
  ctx.fillStyle = theme.ink;
  fitText(ctx, displayName(data), rx, 344, rw, 56, fonts.body, 700, 30);
  rule(rx, 364, rw);
  label('card.handle', rx, 410);
  ctx.fillStyle = theme.ink;
  fitText(ctx, data.handle ? `@${data.handle}` : tx('card.nohandle'), rx, 462, rw, 44, fonts.display);
  rule(rx, 480, rw);
  label('card.faction', rx, 526);
  ctx.fillStyle = theme.accent;
  fitText(ctx, tx(`f.${faction}.name`), rx, 584, rw, 52, fonts.display);
  rule(rx, 602, rw);

  gradeBox(ctx, theme, fonts, tx(`g.${data.grade}`), tx('card.grade'), tier);

  // 搭檔術師
  const px = 470;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, 658, 190, 253);
  ctx.clip();
  ctx.drawImage(partner, px, 658, 190, 253.4);
  ctx.restore();
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(px, 658, 190, 253);
  const sx = px + 214;
  const sw = CARD_W - 56 - sx;
  ctx.fillStyle = theme.label;
  fitText(ctx, tx('card.sorcerer'), sx, 684, sw, 28, fonts.body, 600, 18);
  ctx.fillStyle = theme.ink;
  setFont(ctx, 46, fonts.display);
  const nameLines = wrapText(tx(`s.${data.sorcerer}.name`), sw, (s) => ctx.measureText(s).width).slice(0, 2);
  nameLines.forEach((l, i) => fitText(ctx, l, sx, 744 + i * 50, sw, 46, fonts.display));
  ctx.fillStyle = theme.label;
  setFont(ctx, 28, fonts.body, 500);
  const roleTop = 744 + (nameLines.length - 1) * 50 + 46;
  wrapText(tx(`s.${data.sorcerer}.title`), sw, (s) => ctx.measureText(s).width).slice(0, 3).forEach((l, i) => ctx.fillText(l, sx, roleTop + i * 36));

  // 備註欄：寫給持證人的那句話
  label('card.remarks', 56, 976);
  ctx.fillStyle = theme.ink;
  remarks(ctx, tx(`b.${data.grade}.${data.blessing}` as Key), fonts, theme);

  // 證號、日期、條碼
  label('card.serial', 56, 1186);
  label('card.issued', 400, 1186);
  const issued = data.serial !== null && data.issuedAt !== null;
  ctx.fillStyle = issued ? theme.ink : theme.label;
  fitText(ctx, data.serial ?? tx('card.pending'), 56, 1234, 320, 42, fonts.display);
  fitText(ctx, data.issuedAt !== null ? formatDate(data.issuedAt, lang) : tx('card.pending'), 400, 1234, 340, 42, fonts.display);
  if (data.serial) barcode(ctx, data.serial, theme);
  ctx.fillStyle = theme.label;
  fitText(ctx, tx('card.unofficial'), 56, 1330, 690, 22, fonts.body, 400, 16);

  if (issued) seal(ctx, theme, crestSeal);
  if (tier >= 4) foil(ctx, tier);
  return canvas;
}

function guilloche(ctx: C, theme: CardTheme, seed: string): void {
  let n = 0;
  for (const c of seed) n = (n * 31 + (c.codePointAt(0) ?? 0)) % 997;
  const phase = n / 60;
  ctx.save();
  ctx.strokeStyle = theme.pattern;
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.5;
  for (let k = 0; k < 26; k++) {
    ctx.beginPath();
    for (let x = 0; x <= CARD_W; x += 10) {
      const y = 250 + k * 44 + Math.sin(x / 74 + phase + k * 0.32) * 34 + Math.sin(x / 31 + k * 0.5) * 9;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function band(ctx: C, theme: CardTheme, fonts: Fonts, tx: (k: Key) => string, crest: HTMLImageElement): void {
  ctx.fillStyle = theme.band;
  ctx.fillRect(0, 0, CARD_W, 222);
  ctx.fillStyle = theme.bandInk;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(0, 214, CARD_W, 3);
  ctx.globalAlpha = 1;
  // 掛繩孔
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath();
  ctx.roundRect(CARD_W / 2 - 78, 26, 156, 28, 14);
  ctx.fill();
  ctx.drawImage(crest, 52, 72, 118, 118);
  ctx.fillStyle = theme.bandInk;
  fitText(ctx, tx('card.school'), 196, 144, CARD_W - 250, 80, fonts.display, 400, 40);
  fitText(ctx, tx('card.sub'), 199, 186, CARD_W - 250, 30, fonts.display);
}

function photoBox(ctx: C, theme: CardTheme, fonts: Fonts, tx: (k: Key) => string, photo: HTMLImageElement | null, crest: HTMLImageElement): void {
  const [x, y, s] = [56, 254, 360];
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 6, y - 6, s + 12, s + 12);
  if (photo) {
    ctx.drawImage(photo, x, y, s, s);
  } else {
    ctx.fillStyle = theme.paper;
    ctx.fillRect(x, y, s, s);
    ctx.globalAlpha = 0.7;
    ctx.drawImage(crest, x + 80, y + 56, 200, 200);
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.label;
    ctx.textAlign = 'center';
    fitText(ctx, tx('card.photo'), x + s / 2, y + 320, 300, 34, fonts.display);
    ctx.textAlign = 'left';
  }
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 6, y - 6, s + 12, s + 12);
}

function gradeBox(ctx: C, theme: CardTheme, fonts: Fonts, name: string, label: string, tier: number): void {
  const [x, y, w, h] = [50, 656, 372, 258];
  ctx.fillStyle = theme.band;
  ctx.fillRect(x, y, w, h);
  let ink: string | CanvasGradient = theme.bandInk;
  if (tier >= 4) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    const stops = tier === 5 ? ['#fff6d8', '#f3c14a', '#ffd9f0', '#c6f3ff', '#f6d676'] : ['#fff3c9', '#e9bb48', '#fff6d8', '#d9a02c'];
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    ink = g;
    ctx.strokeStyle = g;
    ctx.lineWidth = 8;
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
  }
  ctx.fillStyle = theme.bandInk;
  fitText(ctx, label, x + 30, y + 54, w - 60, 28, fonts.body, 600);
  // 一行或兩行，挑能印得比較大的那種
  const words = name.split(' ');
  const options = words.length > 1 ? [[name], [words[0] ?? '', words.slice(1).join(' ')]] : [[name]];
  let best = { size: 0, lines: [name] };
  for (const lines of options) {
    const cap = lines.length === 1 ? 156 : 88;
    setFont(ctx, 100, fonts.display);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const size = Math.min(cap, ((w - 56) / widest) * 100);
    if (size * lines.length > best.size * best.lines.length) best = { size, lines };
  }
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, best.size, fonts.display);
  const mid = y + 152;
  best.lines.forEach((l, i) => ctx.fillText(l, x + w / 2, mid + (i - (best.lines.length - 1) / 2) * best.size * 1.02));
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

function remarks(ctx: C, text: string, fonts: Fonts, theme: CardTheme): void {
  const width = CARD_W - 112;
  let size = 38;
  let lines: string[] = [];
  for (; size >= 28; size -= 2) {
    setFont(ctx, size, fonts.body, 500);
    lines = wrapText(text, width, (s) => ctx.measureText(s).width);
    if (lines.length <= 2) break;
  }
  const step = 58;
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = theme.rule;
    ctx.fillRect(56, 1040 + i * step, width, 2);
  }
  ctx.fillStyle = theme.ink;
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, 56, 1026 + i * step));
}

/** 由證號算出的裝飾條紋，看起來像條碼，不是可掃描的格式 */
function barcode(ctx: C, serial: string, theme: CardTheme): void {
  let x = 56;
  ctx.fillStyle = theme.ink;
  const bits = [...serial].map((c) => (c.codePointAt(0) ?? 0).toString(2).padStart(7, '0')).join('');
  for (let i = 0; i < bits.length && x < 740; i++) {
    const w = bits[i] === '1' ? 7 : 3;
    ctx.fillRect(x, 1258, w, 40);
    x += w + 4;
  }
}

function seal(ctx: C, theme: CardTheme, crest: HTMLImageElement): void {
  ctx.save();
  ctx.translate(842, 1226);
  ctx.rotate(-0.12);
  ctx.globalAlpha = 0.94;
  ctx.strokeStyle = theme.seal;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.drawImage(crest, -52, -52, 104, 104);
  ctx.restore();
  // 壓在照片角落的鋼印：只有明暗、沒有顏色
  ctx.save();
  ctx.translate(384, 580);
  ctx.rotate(0.2);
  for (const [dx, color] of [[2.5, 'rgba(0,0,0,.42)'], [-2, 'rgba(255,255,255,.85)']] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(dx, dx, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(dx, dx, 51, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const p = [dx + Math.cos(a) * 34, dx + Math.sin(a) * 34] as const;
      if (i === 0) ctx.moveTo(...p);
      else ctx.lineTo(...p);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function foil(ctx: C, tier: number): void {
  const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  const stops = tier === 5 ? ['#f6d676', '#ffd3ec', '#bff0ff', '#fff6d8', '#e3b23c'] : ['#f6d676', '#c8921a', '#fff3c9', '#e3b23c'];
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.strokeStyle = g;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.roundRect(5, 5, CARD_W - 10, CARD_H - 10, 36);
  ctx.stroke();
}

/** 分享用的 PNG：場景、掛繩、影子、證件 */
export async function renderShare(data: LicenseData): Promise<Blob> {
  const [card, scene] = await Promise.all([renderCard(data), cached(`scene-${data.faction}`, () => sceneSvg(data.faction))]);
  const theme = CARD[data.faction];
  const { canvas, ctx } = surface(SHARE_W, SHARE_H, data.lang);
  const scale = SHARE_H / 1000;
  ctx.drawImage(scene, (SHARE_W - 1600 * scale) / 2, 0, 1600 * scale, SHARE_H);
  const [x, y] = [(SHARE_W - CARD_W) / 2, 140];

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = theme.paper;
  ctx.beginPath();
  ctx.roundRect(x, y, CARD_W, CARD_H, 40);
  ctx.fill();
  ctx.restore();
  ctx.drawImage(card, x, y);

  const mid = SHARE_W / 2;
  ctx.fillStyle = theme.strap;
  ctx.fillRect(mid - 42, 0, 84, 118);
  ctx.fillStyle = '#d5dbe0';
  ctx.beginPath();
  ctx.roundRect(mid - 52, 100, 104, 34, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(mid - 24, 128, 48, 60, 10);
  ctx.fill();
  ctx.fillStyle = '#8d979f';
  ctx.fillRect(mid - 52, 114, 104, 4);

  return pngBlob(canvas);
}

/**
 * 不用 canvas.toBlob：Chromium 會等主執行緒有空才編碼，動畫播放中要等 1 到 5 秒，
 * 分享鈕會一直不能按。同步編碼只要 0.1 秒左右。
 */
function pngBlob(canvas: HTMLCanvasElement): Blob {
  const base64 = canvas.toDataURL('image/png').split(',')[1] ?? '';
  return new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: 'image/png' });
}
