/** 立繪共用零件。畫布一律 600x800，臉的中心在 x=300。 */

export interface Tone {
  skin: string;
  shade: string;
  ink: string;
}

const LINE = 5;

export function shape(d: string, fill: string, ink: string, width = LINE, extra = ''): string {
  return `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
}

export function flat(d: string, fill: string, extra = ''): string {
  return `<path d="${d}" fill="${fill}" ${extra}/>`;
}

export function line(d: string, ink: string, width = LINE, extra = ''): string {
  return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
}

const JAWS = {
  soft: 'M202 300 C200 372 218 420 260 454 Q300 484 340 454 C382 420 400 372 398 300 C396 196 204 196 202 300Z',
  sharp: 'M206 300 C206 370 224 420 272 464 Q300 486 328 464 C376 420 394 370 394 300 C392 196 208 196 206 300Z',
  broad: 'M192 300 C188 380 200 434 246 470 Q300 500 354 470 C400 434 412 380 408 300 C404 190 196 190 192 300Z',
} as const;
export type Jaw = keyof typeof JAWS;

export function head(tone: Tone, jaw: Jaw, fringeShadow = ''): string {
  const d = JAWS[jaw];
  return `
    <path d="M258 420 L258 552 Q300 590 342 552 L342 420Z" fill="${tone.skin}" stroke="${tone.ink}" stroke-width="${LINE}"/>
    <path d="M258 462 Q300 512 342 462 L342 500 Q300 546 258 506Z" fill="${tone.shade}"/>
    <path d="M206 330 C184 318 176 344 184 370 C190 392 204 398 212 388Z" fill="${tone.skin}" stroke="${tone.ink}" stroke-width="${LINE}"/>
    <path d="M394 330 C416 318 424 344 416 370 C410 392 396 398 388 388Z" fill="${tone.shade}" stroke="${tone.ink}" stroke-width="${LINE}"/>
    <clipPath id="face"><path d="${d}"/></clipPath>
    <path d="${d}" fill="${tone.skin}"/>
    <g clip-path="url(#face)">
      <path d="M420 240 L372 260 C388 350 366 430 296 492 L420 500Z" fill="${tone.shade}"/>
      ${fringeShadow ? `<path d="${fringeShadow}" fill="${tone.shade}" transform="translate(6 18)"/>` : ''}
    </g>
    <path d="${d}" fill="none" stroke="${tone.ink}" stroke-width="${LINE}"/>`;
}

export interface EyeStyle {
  iris: string;
  /** 張開程度，10 到 26 */
  open?: number;
  /** 眼尾上揚為負 */
  tilt?: number;
  lash?: number;
  /** 上眼皮蓋住多少，0 到 1 */
  lid?: number;
}

const EYE_Y = 350;
const EYE_DX = 49;

export function eye(side: -1 | 1, tone: Tone, s: EyeStyle): string {
  const { open = 20, tilt = -4, lash = 8, lid = 0 } = s;
  const cx = 300 + side * EYE_DX;
  const x = (n: number) => (cx + side * n).toFixed(1);
  const y = (n: number) => (EYE_Y + n).toFixed(1);
  const id = side < 0 ? 'eyeL' : 'eyeR';
  const white = `M${x(-25)} ${y(6)} Q${x(-8)} ${y(-open)} ${x(10)} ${y(-open + 1)} Q${x(26)} ${y(-open + 6)} ${x(30)} ${y(tilt)} Q${x(20)} ${y(open * 0.72)} ${x(2)} ${y(open * 0.74)} Q${x(-16)} ${y(open * 0.6)} ${x(-25)} ${y(6)}Z`;
  const r = Math.max(13, open * 0.92);
  return `
    <clipPath id="${id}"><path d="${white}"/></clipPath>
    <path d="${white}" fill="#fdfdf8"/>
    <g clip-path="url(#${id})">
      <ellipse cx="${x(1)}" cy="${y(0)}" rx="${r * 0.86}" ry="${r}" fill="${s.iris}"/>
      <ellipse cx="${x(1)}" cy="${y(-1)}" rx="${r * 0.4}" ry="${r * 0.52}" fill="${tone.ink}"/>
      <path d="M${cx - 30} ${y(-open - 4)} H${cx + 34} V${y(-open + 9 + lid * open)} H${cx - 30}Z" fill="${tone.ink}" opacity=".34"/>
      ${lid > 0 ? `<path d="M${cx - 34} ${y(-open - 6)} H${cx + 36} V${y(-open + lid * open * 1.5)} H${cx - 34}Z" fill="${tone.skin}"/>` : ''}
    </g>
    ${lid > 0 ? line(`M${x(-24)} ${y(-open + lid * open * 1.5 + 3)} L${x(33)} ${y(-open + lid * open * 1.5)}`, tone.ink, lash) : `<path d="M${x(-27)} ${y(8)} Q${x(-10)} ${y(-open - 2)} ${x(10)} ${y(-open - 1)} Q${x(28)} ${y(-open + 4)} ${x(34)} ${y(tilt)} L${x(42)} ${y(tilt - 9)} Q${x(28)} ${y(-open - lash)} ${x(8)} ${y(-open - lash)} Q${x(-14)} ${y(-open - lash + 1)} ${x(-27)} ${y(8)}Z" fill="${tone.ink}"/>`}
    <circle cx="${cx - 5}" cy="${y(-open * 0.32 + lid * 8)}" r="${Math.max(3.2, open * 0.2)}" fill="#fff"/>
    ${line(`M${x(8)} ${y(open * 0.78)} Q${x(20)} ${y(open * 0.72)} ${x(27)} ${y(open * 0.36)}`, tone.ink, 3)}`;
}

export function eyes(tone: Tone, s: EyeStyle): string {
  return eye(-1, tone, s) + eye(1, tone, s);
}

/** 閉眼。bend 正值是笑眼，負值是打瞌睡。 */
export function closedEye(side: -1 | 1, tone: Tone, bend = 16): string {
  const cx = 300 + side * EYE_DX;
  return line(`M${cx - 28} ${EYE_Y + bend / 3} Q${cx} ${EYE_Y - bend} ${cx + 28} ${EYE_Y + bend / 3}`, tone.ink, 8);
}

export function brow(side: -1 | 1, color: string, o: { y?: number; tilt?: number; w?: number } = {}): string {
  const { y = 306, tilt = 0, w = 9 } = o;
  const cx = 300 + side * EYE_DX;
  const x = (n: number) => cx + side * n;
  return flat(
    `M${x(-26)} ${y + tilt} Q${x(4)} ${y - 13} ${x(36)} ${y + 3} Q${x(6)} ${y - 13 + w} ${x(-26)} ${y + tilt + w}Z`,
    color,
  );
}

export function brows(color: string, o: { y?: number; tilt?: number; w?: number } = {}): string {
  return brow(-1, color, o) + brow(1, color, o);
}

export function nose(tone: Tone): string {
  return `${flat('M302 372 L292 404 Q300 412 312 405Z', tone.shade)}${line('M291 405 Q299 411 306 407', tone.ink, 3.5)}`;
}

export function mouth(tone: Tone, kind: 'calm' | 'smile' | 'grin' | 'smirk' | 'open' | 'flat'): string {
  switch (kind) {
    case 'calm':
      return line('M282 436 Q300 442 318 435', tone.ink) + line('M294 450 Q300 452 307 450', tone.shade, 4);
    case 'smile':
      return line('M274 430 Q300 452 326 429', tone.ink) + line('M293 454 Q300 457 308 454', tone.shade, 4);
    case 'grin':
      return shape('M268 426 Q300 434 332 425 Q326 460 300 460 Q274 460 268 426Z', '#fdfdf8', tone.ink);
    case 'smirk':
      return line('M280 438 Q304 444 326 426', tone.ink);
    case 'open':
      return shape('M280 430 Q300 426 320 429 Q318 456 300 456 Q282 456 280 430Z', '#a83a3a', tone.ink);
    case 'flat':
      return line('M280 437 L320 437', tone.ink);
  }
}

export function blush(color: string): string {
  return `<ellipse cx="232" cy="398" rx="22" ry="11" fill="${color}" opacity=".45"/><ellipse cx="366" cy="398" rx="20" ry="11" fill="${color}" opacity=".45"/>`;
}

export const SHOULDERS =
  'M66 810 C70 690 104 622 212 584 C236 575 252 560 258 540 Q300 590 342 540 C348 560 364 575 388 584 C496 622 530 690 534 810Z';

export function dots(id: string, color: string, gap = 12, r = 2.6): string {
  return `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="${gap / 2}" cy="${gap / 2}" r="${r}" fill="${color}"/></pattern>`;
}

/** 固定亂數，讓背景每次長得一樣 */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
