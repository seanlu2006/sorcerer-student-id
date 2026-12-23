import type { FactionId } from '../data/types.ts';
import { seeded } from './parts.ts';

/** 每個陣營的場景背景，1600x1000，置中裁切。同時用在選陣營面板、抽選畫面和分享圖。 */

function kosen(): string {
  const rnd = seeded(11);
  const smudges = Array.from({ length: 14 }, () => {
    const x = rnd() * 1600;
    const y = rnd() * 900;
    return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(140 + rnd() * 240).toFixed(0)}" ry="${(24 + rnd() * 46).toFixed(0)}" fill="#e6f0e4" opacity="${(0.025 + rnd() * 0.04).toFixed(3)}" transform="rotate(${(-26 + rnd() * 18).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
  }).join('');
  const grid = Array.from({ length: 6 }, (_, i) => `M96 ${170 + i * 62} H470 M${96 + i * 74.8} 170 V480`).join(' ');
  return `<rect width="1600" height="1000" fill="#1f463b"/>${smudges}
    <g fill="none" stroke="#e4efe2" stroke-linecap="round" stroke-width="4" opacity=".42" filter="url(#chalk)">
      <path d="${grid}"/>
      <path d="M118 200 l28 22 M190 262 h36 M270 330 l30 -20 M345 200 h30 M120 390 h44 M420 390 l24 24 M424 414 l22 -26" stroke="#f3c14a"/>
      <circle cx="1290" cy="330" r="210"/><circle cx="1290" cy="330" r="186" stroke-width="2.5"/>
      <path d="M1158 198 H1422 V462 H1158Z M1290 144 L1476 330 L1290 516 L1104 330Z" stroke-width="3"/>
      <path d="M640 160 q40 -60 80 0 t80 0 t80 0 M640 210 h250 M890 210 l-22 -14 M890 210 l-22 14" />
      <path d="M150 640 C230 560 330 720 420 640 S600 600 660 660" stroke="#f1a9a0"/>
      <path d="M1040 700 l60 -90 l60 90z M1100 610 v90 M1210 700 h120 M1210 670 h80 M1210 640 h100"/>
    </g>
    <rect y="952" width="1600" height="48" fill="#8a6236"/><rect y="952" width="1600" height="8" fill="#b98a52"/>
    <rect x="240" y="938" width="92" height="16" rx="4" fill="#f5f7ee"/><rect x="352" y="938" width="64" height="16" rx="4" fill="#f1a9a0"/><rect x="1180" y="938" width="80" height="16" rx="4" fill="#f3c14a"/>`;
}

function mahoraga(): string {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const long = i % 6 === 0 ? 50 : 22;
    const p = (r: number) => `${(1180 + Math.cos(a) * r).toFixed(1)} ${(420 + Math.sin(a) * r).toFixed(1)}`;
    return `M${p(600)} L${p(600 + long)}`;
  }).join(' ');
  return `<rect width="1600" height="1000" fill="#d3dae2"/>
    <g fill="none">
      <circle cx="1180" cy="420" r="560" stroke="#e6ebf0" stroke-width="80"/>
      <path d="${ticks}" stroke="#9aa7b6" stroke-width="5"/>
      <path d="M1180 10 A410 410 0 1 1 770 420" stroke="#b9c4d0" stroke-width="54"/>
      <path d="M1440 420 A260 260 0 1 1 1180 160" stroke="#2440d8" stroke-width="26"/>
      <path d="M1047 497 A154 154 0 1 1 1180 574" stroke="#131a2a" stroke-width="14"/>
    </g>
    <path d="M0 820 C300 740 520 900 860 830 S1360 760 1600 850 V1000 H0Z" fill="#131a2a" opacity=".12"/>
    <path d="M0 890 C340 820 620 950 940 890 S1400 850 1600 910 V1000 H0Z" fill="#131a2a" opacity=".92"/>`;
}

function sukuna(): string {
  return `<rect width="1600" height="1000" fill="#c9230f"/>
    <rect width="1600" height="1000" fill="url(#half)"/>
    <path d="M-40 330 L1640 -60 L1640 -10 L-40 344Z" fill="#1d0b0a"/>
    <path d="M-40 610 L1640 250 L1640 262 L-40 640Z" fill="#8e1409"/>
    <path d="M-40 1000 L1640 560 L1640 700 L700 850 L-40 1040Z" fill="#1d0b0a"/>
    <path d="M900 830 L1640 640 L1640 652 L900 838Z" fill="#ff6a3d"/>
    <path d="M1090 0 L1110 0 L820 1000 L812 1000Z" fill="#8e1409" opacity=".7"/>
    <path d="M0 980 C120 900 210 960 300 930 S520 900 640 960 S900 930 1010 962 S1360 900 1600 950 V1000 H0Z" fill="#1d0b0a"/>`;
}

const SCENES: Record<FactionId, () => string> = { kosen, mahoraga, sukuna };

export function sceneSvg(id: FactionId): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
    <defs>
      <filter id="chalk" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6"/></filter>
      <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e1409" stop-opacity="0"/><stop offset="1" stop-color="#8e1409" stop-opacity=".9"/></linearGradient>
      <pattern id="dot" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="7" cy="7" r="3.4" fill="#fff"/></pattern>
      <mask id="m"><rect width="1600" height="1000" fill="url(#dot)"/></mask>
      <pattern id="half" width="1600" height="1000" patternUnits="userSpaceOnUse"><rect width="1600" height="1000" fill="url(#fade)" mask="url(#m)"/></pattern>
    </defs>${SCENES[id]()}</svg>`;
}

/** 每個陣營的粒子顏色 */
export const SPARKS: Record<FactionId, readonly string[]> = {
  kosen: ['#f5f7ee', '#dbe9dc', '#f3c14a', '#f1a9a0'],
  mahoraga: ['#2440d8', '#131a2a', '#ffffff', '#8fa0b4'],
  sukuna: ['#ffb02e', '#ff6a3d', '#fff1e6', '#1d0b0a'],
};
