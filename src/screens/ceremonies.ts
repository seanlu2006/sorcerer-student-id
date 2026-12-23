import { crestGroup } from '../art/crests.ts';
import { portraitSvg, svgUrl } from '../art/portraits.ts';
import { SPARKS } from '../art/scenes.ts';
import type { FactionId, SorcererId } from '../data/types.ts';
import { sfx } from '../fx/audio.ts';
import { burst, centerOf } from '../fx/particles.ts';
import { reducedMotion, type Show } from '../fx/show.ts';
import { find } from '../lib/dom.ts';

/**
 * 三個陣營各自的召喚演出。
 * 高専：粉筆畫陣，符紙翻面。魔虛羅：轉環三段卡榫，影子裡先看到剪影。宿儺：封紙被切開滑落。
 */
export interface Ceremony {
  build(rig: HTMLElement): void;
  /** 蓄力中，level 從 0 到 1 */
  charge(rig: HTMLElement, level: number): void;
  reveal(rig: HTMLElement, id: SorcererId, show: Show): Promise<void>;
  /** 重抽前的道別 */
  dismiss(rig: HTMLElement, show: Show): Promise<void>;
}

const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
const EASE_IN = 'cubic-bezier(.6,0,.9,.3)';

function portrait(faction: FactionId, id: SorcererId): string {
  return `<img class="portrait" src="${svgUrl(portraitSvg(faction, id))}" alt="" draggable="false">`;
}

function ofuda(): string {
  return `<svg viewBox="0 0 300 400" aria-hidden="true"><rect width="300" height="400" fill="#f3f1df"/>
    <rect x="14" y="14" width="272" height="372" fill="none" stroke="#c8361f" stroke-width="5"/>
    <g fill="none" stroke="#c8361f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M96 58 H204 M150 40 V104 M108 82 H192"/>
      <path d="M92 306 C130 286 170 326 208 304 M150 288 V362 M112 338 L188 330"/>
    </g>
    <g transform="translate(75 120) scale(1.5)" color="#1f463b">${crestGroup('kosen')}</g></svg>`;
}

const kosen: Ceremony = {
  build(rig) {
    rig.innerHTML = `
      <svg class="circle" viewBox="0 0 600 600" aria-hidden="true">
        <g fill="none" stroke-linecap="round">
          <circle cx="300" cy="300" r="284" pathLength="1"/><circle cx="300" cy="300" r="258" pathLength="1"/>
          <path d="M118 118 H482 V482 H118Z" pathLength="1"/><path d="M300 42 L558 300 L300 558 L42 300Z" pathLength="1"/>
          <circle class="hot" cx="300" cy="300" r="182" pathLength="1"/>
        </g></svg>
      ${[0, 1, 2, 3].map((i) => `<div class="fan" style="--i:${i}">${ofuda()}</div>`).join('')}
      <div class="card"><div class="face back">${ofuda()}</div><div class="face front"></div></div>`;
  },
  charge(rig, level) {
    rig.style.setProperty('--charge', level.toFixed(3));
    if (Math.random() < 0.2) sfx.chalk();
    if (Math.random() < 0.3) {
      const c = centerOf(rig);
      const a = level * Math.PI * 2 - Math.PI / 2;
      burst({ kind: 'dust', x: c.x + Math.cos(a) * c.h * 0.5, y: c.y + Math.sin(a) * c.h * 0.5, count: 3, colors: SPARKS.kosen, speed: 70, gravity: 160, size: 3, life: 0.7 });
    }
  },
  async reveal(rig, id, show) {
    const card = find(rig, '.card');
    const front = find(rig, '.front');
    front.innerHTML = portrait('kosen', id);
    sfx.whoosh();
    rig.querySelectorAll('.fan').forEach((fan, i) => {
      const side = i < 2 ? -1 : 1;
      void show.play(fan, [
        {},
        { transform: `translate(${side * (60 + i * 26)}%, -190%) rotate(${side * 70}deg)`, opacity: 0 },
      ], { duration: 720, delay: i * 70, easing: EASE_IN }).catch(() => undefined);
    });
    await show.play(card, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-5%) scale(1.07)' }], { duration: 620, easing: EASE_OUT });
    // 翻面前的安靜：陣縮一下，全場停住
    void show.play(find(rig, '.circle'), [{ transform: 'scale(1)' }, { transform: 'scale(.9) rotate(8deg)' }], { duration: 700, easing: EASE_OUT }).catch(() => undefined);
    sfx.heart();
    await show.wait(720);
    sfx.flip();
    await show.play(card, [
      { transform: 'translateY(-5%) scale(1.07) rotateY(0deg)' },
      { transform: 'translateY(-9%) scale(1.12) rotateY(450deg)', offset: 0.72, easing: EASE_OUT },
      { transform: 'translateY(0) scale(1) rotateY(540deg)' },
    ], { duration: 1050, easing: 'cubic-bezier(.45,0,.3,1)' });
    const c = centerOf(card);
    burst({ kind: 'dust', x: c.x, y: c.y, count: 70, colors: SPARKS.kosen, speed: 520, size: 8, life: 1.2 });
    burst({ kind: 'paper', x: c.x, y: c.y, count: 26, colors: SPARKS.kosen, speed: 620, size: 7, life: 1.8, gravity: 380 });
    void show.play(find(rig, '.circle'), [{ transform: 'scale(.9) rotate(8deg)' }, { transform: 'scale(1.06) rotate(45deg)' }], { duration: 1400, easing: EASE_OUT }).catch(() => undefined);
  },
  async dismiss(rig, show) {
    // 板擦從左擦到右
    const card = find(rig, '.card');
    const c = centerOf(card);
    for (let i = 0; i < 6 && !show.skipped; i++) {
      show.after(i * 130, () => {
        sfx.chalk();
        burst({ kind: 'dust', x: c.x - c.w / 2 + (c.w / 6) * (i + 0.5), y: c.y, count: 14, colors: SPARKS.kosen, speed: 120, size: 7, life: 0.9, gravity: 220, jitterY: c.h * 0.9 });
      });
    }
    // 裁切要放在圖上：放在翻面的卡片上會破壞 3D 變形
    await show.play(find(rig, '.front .portrait'), [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 860, easing: 'linear' });
  },
};

const RINGS = [
  { r: 270, from: -210 },
  { r: 206, from: 150 },
  { r: 142, from: -120 },
];

const mahoraga: Ceremony = {
  build(rig) {
    const ring = (r: number, i: number) => {
      const gap = 0.16;
      const p = (a: number) => `${(300 + Math.cos(a) * r).toFixed(1)} ${(300 + Math.sin(a) * r).toFixed(1)}`;
      const start = -Math.PI / 2 + gap;
      const end = -Math.PI / 2 - gap;
      return `<g class="ring" data-i="${i}" style="transform:rotate(${RINGS[i]?.from ?? 0}deg)">
        <path d="M${p(start)} A${r} ${r} 0 1 1 ${p(end)}" fill="none" stroke-width="44"/>
        <path class="notch" d="M${p(Math.PI / 2 - 0.09)} A${r} ${r} 0 0 1 ${p(Math.PI / 2 + 0.09)}" fill="none" stroke-width="44"/></g>`;
    };
    rig.innerHTML = `
      <div class="pool"></div>
      <div class="card"><div class="shade"></div><div class="front"></div></div>
      <svg class="rings" viewBox="0 0 600 600" aria-hidden="true">
        ${RINGS.map(({ r }, i) => ring(r, i)).join('')}
        <path class="pointer" d="M300 -2 L322 -40 H278Z"/>
        <g class="core" transform="translate(222 222) scale(1.56)">${crestGroup('mahoraga')}</g>
      </svg>`;
    rig.dataset['locked'] = '0';
  },
  charge(rig, level) {
    rig.style.setProperty('--charge', level.toFixed(3));
    const locked = Math.min(3, Math.floor(level * 3.001));
    rig.querySelectorAll<SVGElement>('.ring').forEach((el, i) => {
      const def = RINGS[i];
      if (!def) return;
      const own = Math.min(1, Math.max(0, level * 3 - i));
      // 機械感：一格一格走，不是滑過去
      const stepped = Math.floor(own * 6) / 6;
      el.style.transform = `rotate(${def.from * (1 - stepped)}deg)`;
      el.classList.toggle('locked', i < locked);
    });
    if (locked > Number(rig.dataset['locked'])) {
      rig.dataset['locked'] = String(locked);
      sfx.clunk();
      const c = centerOf(rig);
      burst({ kind: 'shard', x: c.x, y: c.y - (c.h / 2) * ((RINGS[locked - 1]?.r ?? 0) / 300), count: 12, colors: SPARKS.mahoraga, speed: 300, size: 5, life: 0.6 });
      if (typeof navigator.vibrate === 'function' && !reducedMotion()) navigator.vibrate(25);
    }
  },
  async reveal(rig, id, show) {
    const card = find(rig, '.card');
    find(rig, '.front').innerHTML = portrait('mahoraga', id);
    find(rig, '.shade').innerHTML = `<img class="portrait" src="${svgUrl(portraitSvg('mahoraga', id, true))}" alt="" draggable="false">`;
    void show.play(find(rig, '.core'), [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).catch(() => undefined);
    rig.querySelectorAll('.ring').forEach((el, i) => {
      void show.play(el, [
        { transform: 'rotate(0deg) scale(1)', opacity: 1 },
        { transform: `rotate(${i % 2 ? -90 : 90}deg) scale(${1.5 + i * 0.32})`, opacity: 0 },
      ], { duration: 1100, delay: i * 90, easing: EASE_OUT }).catch(() => undefined);
    });
    sfx.sink();
    void show.play(find(rig, '.pointer'), [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).catch(() => undefined);
    await show.play(find(rig, '.pool'), [{ transform: 'translateX(-50%) scale(0)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 700, easing: EASE_OUT });
    // 先從影子裡升起一個剪影
    await show.play(card, [
      { transform: 'translateY(62%)', clipPath: 'inset(0 0 100% 0)', opacity: 1 },
      { transform: 'translateY(0)', clipPath: 'inset(0 0 0% 0)', opacity: 1 },
    ], { duration: 1050, easing: EASE_OUT });
    sfx.heart();
    await show.wait(760);
    sfx.clunk();
    const c = centerOf(card);
    burst({ kind: 'shard', x: c.x, y: c.y, count: 60, colors: SPARKS.mahoraga, speed: 640, size: 8, life: 1 });
    await show.play(find(rig, '.front'), [{ clipPath: 'circle(0% at 50% 44%)' }, { clipPath: 'circle(90% at 50% 44%)' }], { duration: 760, easing: 'cubic-bezier(.7,0,.2,1)' });
  },
  async dismiss(rig, show) {
    sfx.sink();
    await show.play(find(rig, '.front'), [{ clipPath: 'circle(90% at 50% 44%)' }, { clipPath: 'circle(0% at 50% 44%)' }], { duration: 480, easing: EASE_IN });
    await show.play(find(rig, '.card'), [
      { transform: 'translateY(0)', clipPath: 'inset(0 0 0% 0)' },
      { transform: 'translateY(62%)', clipPath: 'inset(0 0 100% 0)' },
    ], { duration: 640, easing: EASE_IN });
    await show.play(find(rig, '.pool'), [{ transform: 'translateX(-50%) scale(1)' }, { transform: 'translateX(-50%) scale(0)' }], { duration: 300 });
  },
};

/** 封紙被三刀切成四塊，數字是百分比座標 */
const PIECES = [
  { clip: 'polygon(0 0, 100% 0, 100% 14%, 0 38%)', x: 46, y: -40, r: 16 },
  { clip: 'polygon(0 38%, 100% 14%, 100% 44%, 0 62%)', x: -64, y: 16, r: -14 },
  { clip: 'polygon(0 62%, 100% 44%, 100% 70%, 0 90%)', x: 60, y: 34, r: 12 },
  { clip: 'polygon(0 90%, 100% 70%, 100% 100%, 0 100%)', x: -30, y: 70, r: -18 },
] as const;
const CUTS = ['M-60 160 L360 47', 'M-60 259 L360 165', 'M-60 376 L360 265'];

const sukuna: Ceremony = {
  build(rig) {
    const wrap = `<svg viewBox="0 0 300 400" aria-hidden="true"><rect width="300" height="400" fill="#1d0b0a"/>
      <path d="M0 0 L300 400 M300 0 L0 400" stroke="#3a1a16" stroke-width="30"/>
      <rect x="10" y="10" width="280" height="380" fill="none" stroke="#c9230f" stroke-width="4"/>
      <g transform="translate(70 120) scale(1.6)" color="#ff6a3d">${crestGroup('sukuna')}</g></svg>`;
    rig.innerHTML = `
      <div class="card"><div class="front"></div>
        ${PIECES.map((p) => `<div class="piece" style="clip-path:${p.clip}">${wrap}</div>`).join('')}
        <svg class="seams" viewBox="0 0 300 400" aria-hidden="true">${CUTS.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</svg>
      </div>`;
  },
  charge(rig, level) {
    rig.style.setProperty('--charge', level.toFixed(3));
    const card = find(rig, '.card');
    const shake = level * 5;
    card.style.transform = `translate(${((Math.random() - 0.5) * shake).toFixed(1)}px, ${((Math.random() - 0.5) * shake).toFixed(1)}px)`;
    if (Math.random() < 0.12 + level * 0.4) {
      const c = centerOf(card);
      burst({ kind: 'ember', x: c.x, y: c.y + c.h / 2, count: 2 + Math.round(level * 3), colors: ['#ffb02e', '#ff6a3d', '#fff1e6'], speed: 240, spread: 1, size: 8, life: 1.3, gravity: -140, jitterX: c.w });
      if (Math.random() < 0.5) sfx.crackle();
    }
  },
  async reveal(rig, id, show) {
    const card = find(rig, '.card');
    card.style.transform = '';
    find(rig, '.front').innerHTML = portrait('sukuna', id);
    const seams = [...rig.querySelectorAll('.seams path')];
    for (const seam of seams) {
      sfx.slash();
      await show.play(seam, [
        { strokeDashoffset: 1, strokeWidth: 12, opacity: 1 },
        { strokeDashoffset: 0, strokeWidth: 5, opacity: 1 },
      ], { duration: 150, easing: 'ease-out' });
      await show.wait(120);
    }
    // 切完了，紙還沒發現自己被切開
    await show.wait(820);
    const c = centerOf(card);
    sfx.whoosh();
    burst({ kind: 'ember', x: c.x, y: c.y, count: 80, colors: SPARKS.sukuna, speed: 620, size: 9, life: 1.2, gravity: -80 });
    seams.forEach((s) => void show.play(s, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).catch(() => undefined));
    void show.play(find(rig, '.front'), [{ transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 1200, easing: EASE_OUT }).catch(() => undefined);
    await Promise.all([...rig.querySelectorAll('.piece')].map((piece, i) => {
      const p = PIECES[i];
      return show.play(piece, [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${(p?.x ?? 0) * 0.3}%, ${(p?.y ?? 0) * 0.12}%)`, opacity: 1, offset: 0.3, easing: EASE_IN },
        { transform: `translate(${p?.x ?? 0}%, ${(p?.y ?? 0) + 60}%) rotate(${p?.r ?? 0}deg)`, opacity: 0 },
      ], { duration: 980, delay: i * 50 });
    }));
  },
  async dismiss(rig, show) {
    const front = find(rig, '.front');
    const twin = front.cloneNode(true) as HTMLElement;
    front.after(twin);
    front.style.clipPath = 'polygon(0 0, 100% 0, 100% 34%, 0 64%)';
    twin.style.clipPath = 'polygon(0 64%, 100% 34%, 100% 100%, 0 100%)';
    sfx.slash();
    await show.wait(360);
    sfx.whoosh();
    await Promise.all([
      show.play(front, [{ transform: 'none', opacity: 1 }, { transform: 'translate(46%, -26%) rotate(12deg)', opacity: 0 }], { duration: 620, easing: EASE_IN }),
      show.play(twin, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-46%, 46%) rotate(-12deg)', opacity: 0 }], { duration: 620, easing: EASE_IN }),
    ]);
  },
};

export const CEREMONIES: Record<FactionId, Ceremony> = { kosen, mahoraga, sukuna };
