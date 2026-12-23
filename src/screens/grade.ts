import { crestSvg } from '../art/crests.ts';
import { SPARKS } from '../art/scenes.ts';
import { GRADES, gradeOf } from '../data/game.ts';
import type { FactionId } from '../data/types.ts';
import { sfx } from '../fx/audio.ts';
import { hold } from '../fx/hold.ts';
import { burst, centerOf, clearParticles } from '../fx/particles.ts';
import { Cancelled, Show, reducedMotion } from '../fx/show.ts';
import { bind, t, type Key } from '../i18n/index.ts';
import { find, h } from '../lib/dom.ts';
import { drawBlessing, drawGrade } from '../lib/draw.ts';
import type { Screen } from './context.ts';

const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
const GOLD = ['#f6d676', '#e3b23c', '#fff6d8', '#ffffff'];

/** 鑑定書演出：融蠟封、開信、等級名飛快輪過、全場安靜，最後一章蓋下去。 */
export const gradeScreen: Screen = ({ root, state, dispatch, go, announce }) => {
  const faction = state().faction as FactionId;
  let show = new Show();
  let release: () => void = () => undefined;

  const rig = h('div', { class: 'rig rig-mail' });
  const dark = h('div', { class: 'hush', attrs: { 'aria-hidden': 'true' } });
  const panel = h('div', { class: 'panel' });
  const section = h('section', { class: 'draw' }, [dark, h('div', { class: 'stage' }, [rig]), panel]);
  root.append(section);

  const phase = (name: 'idle' | 'busy' | 'done') => {
    section.dataset['phase'] = name;
  };
  const guard = (job: Promise<void>) => {
    job.catch((e: unknown) => {
      if (!(e instanceof Cancelled)) throw e;
    });
  };

  function build(): void {
    const seal = (half: string) =>
      `<div class="wax ${half}"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="blob" d="M60 6 C78 2 92 12 100 24 C114 32 116 52 112 66 C114 84 100 98 86 104 C74 116 52 116 38 108 C20 104 8 88 10 70 C2 54 10 34 24 26 C32 12 46 6 60 6Z"/><circle cx="60" cy="60" r="38" class="rim"/></svg><span>${crestSvg(faction)}</span></div>`;
    rig.innerHTML = `
      <div class="env">
        <div class="env-back"></div>
        <div class="letter">
          <div class="letter-in">
            <span class="letter-crest">${crestSvg(faction)}</span>
            <p class="letter-title"></p><p class="letter-line"></p>
            <div class="slot"><span class="roll" aria-hidden="true"></span><div class="stamp"><b></b></div></div>
            <div class="rays" aria-hidden="true"></div>
          </div>
        </div>
        <div class="env-front"></div>
        <div class="env-flap"></div>
        <div class="seal">${seal('left')}${seal('right')}
          <svg class="cracks" viewBox="0 0 120 120" aria-hidden="true"><path pathLength="1" d="M64 4 L54 30 L66 48 L52 70 L62 90 L56 116"/><path pathLength="1" d="M54 30 L34 40 M66 48 L92 42 M52 70 L30 82 M62 90 L84 96"/></svg></div>
      </div>`;
    bind(find(rig, '.letter-title'), 'grade.doc');
    bind(find(rig, '.letter-line'), 'grade.docLine');
  }

  function idle(): void {
    phase('idle');
    build();
    const start = h('button', { class: 'btn primary', attrs: { type: 'button', 'data-testid': 'draw-grade' } }, [h('span', { t: 'grade.start' })]);
    const draws = state().gradeDraws;
    panel.replaceChildren(
      ...(draws > 0 ? [h('p', { class: 'nth', t: 'grade.nth', vars: { n: draws + 1 } })] : []),
      h('h1', { t: 'grade.title', attrs: { tabindex: '-1' } }),
      h('p', { class: 'hint', t: 'grade.hint' }),
      h('div', { class: 'actions' }, [start]),
    );
    const seal = find(rig, '.seal');
    release = hold([rig, start], {
      ms: 1300,
      tapCompletes: true,
      onStart: () => bind(find(start, 'span'), 'grade.busy'),
      onLevel: (level) => {
        start.style.setProperty('--level', level.toFixed(3));
        seal.style.setProperty('--charge', level.toFixed(3));
        seal.style.transform = `translate(-50%, -50%) rotate(${(Math.sin(level * 60) * level * 5).toFixed(2)}deg) scale(${(1 + level * 0.12).toFixed(3)})`;
        if (Math.random() < level * 0.3) sfx.crackle();
      },
      onDone: () => guard(appraise()),
    });
  }

  async function appraise(): Promise<void> {
    phase('busy');
    const skip = h('button', { class: 'btn quiet', t: 'draw.skip', attrs: { type: 'button', 'data-testid': 'skip' }, on: { click: () => show.skip() } });
    panel.replaceChildren(h('p', { class: 'hint', t: 'grade.busy' }), h('div', { class: 'actions' }, [skip]));
    const id = drawGrade(Math.random);
    const blessing = drawBlessing(Math.random);
    const { tier } = gradeOf(id);
    show = new Show();
    if (reducedMotion()) show.skip();

    await open();
    await roll();
    await stamp(`g.${id}`, tier);

    dispatch({ type: 'gradeDrawn', grade: id, blessing });
    reveal(true);
  }

  async function open(): Promise<void> {
    const seal = find(rig, '.seal');
    const c = centerOf(seal);
    sfx.crack();
    burst({ kind: 'shard', x: c.x, y: c.y, count: 26, colors: [getComputedStyle(seal).getPropertyValue('--wax').trim() || '#c8361f', '#7d170d'], speed: 380, size: 5, life: 0.8, gravity: 900 });
    void show.play(find(seal, '.cracks'), [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).catch(() => undefined);
    void show.play(find(seal, '.left'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(-70%, 160%) rotate(-60deg)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.5,0,.9,.5)' }).catch(() => undefined);
    await show.play(find(seal, '.right'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(70%, 170%) rotate(70deg)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.5,0,.9,.5)' });
    sfx.paper();
    await show.play(find(rig, '.env-flap'), [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' });
    find(rig, '.env-flap').style.zIndex = '0';
    sfx.paper();
    await show.play(find(rig, '.letter'), [{ transform: 'translate(-50%, 0) scale(.86)' }, { transform: 'translate(-50%, -52%) scale(.92)' }], { duration: 780, easing: EASE_OUT });
    find(rig, '.letter').style.zIndex = '5';
    // 出了信封就不用再裁，光線才不會被切掉
    find(rig, '.letter').style.clipPath = 'none';
    for (const part of ['.env-back', '.env-front', '.env-flap']) {
      void show.play(find(rig, part), [{ translate: '0 0', opacity: 1 }, { translate: '0 70%', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.6,0,.9,.3)' }).catch(() => undefined);
    }
    await show.play(find(rig, '.letter'), [{ transform: 'translate(-50%, -52%) scale(.92)' }, { transform: 'translate(-50%, var(--settle)) scale(1)' }], { duration: 620, easing: EASE_OUT });
  }

  /** 等級名輪轉，越來越慢，最後停在空白 */
  async function roll(): Promise<void> {
    const label = find(rig, '.roll');
    if (show.skipped) return;
    let gap = 55;
    for (let i = 0; gap < 330; i++) {
      const g = GRADES[(i * 5 + 2) % GRADES.length];
      label.textContent = g ? t(`g.${g.id}`) : '';
      sfx.tick();
      await show.wait(gap);
      gap *= 1.17;
      if (show.skipped) break;
    }
    label.textContent = '';
    for (let i = 0; i < 2; i++) {
      if (!show.skipped) sfx.heart();
      await show.play(find(rig, '.letter-in'), [{ transform: 'scale(1)' }, { transform: 'scale(1.025)', offset: 0.25 }, { transform: 'scale(1)' }], { duration: 640, easing: 'ease-out' });
    }
  }

  async function stamp(name: Key, tier: number): Promise<void> {
    const mark = find(rig, '.stamp');
    bind(find(mark, 'b'), name);
    rig.dataset['tier'] = String(tier);
    if (tier >= 4) {
      await show.play(dark, [{ opacity: 0 }, { opacity: tier === 5 ? 0.86 : 0.55 }], { duration: 420, easing: 'ease-out' });
      if (tier === 5) await show.wait(700);
    }
    await show.play(mark, [
      { transform: 'scale(3.4) rotate(6deg)', opacity: 0 },
      { transform: 'scale(2.2) rotate(2deg)', opacity: 1, offset: 0.35 },
      { transform: 'scale(1) rotate(-5deg)', opacity: 1 },
    ], { duration: 340, easing: 'cubic-bezier(.7,0,1,.6)' });
    sfx.stamp();
    if (typeof navigator.vibrate === 'function' && !reducedMotion()) navigator.vibrate(40);
    const c = centerOf(mark);
    const colors = tier >= 4 ? GOLD : SPARKS[faction];
    burst({ kind: 'shard', x: c.x, y: c.y, count: 16 + tier * 14, colors, speed: 380 + tier * 90, size: 6, life: 0.8 + tier * 0.12, gravity: 300 });
    burst({ kind: 'paper', x: c.x, y: c.y, count: 14 + tier * 22, colors: [...colors, ...SPARKS[faction]], speed: 480 + tier * 90, size: 7, life: 2 + tier * 0.25, gravity: 420, spread: 3.4 });
    const jolt = 3 + tier * 1.6;
    void show.play(find(rig, '.letter-in'), [
      { transform: 'translateY(0)' },
      { transform: `translate(${jolt}px, ${jolt * 1.6}px) rotate(.8deg)` },
      { transform: `translate(${-jolt * 0.7}px, ${-jolt * 0.5}px) rotate(-.5deg)` },
      { transform: 'translate(0, 0)' },
    ], { duration: 360 }).catch(() => undefined);
    if (tier >= 3) {
      void show.play(find(rig, '.rays'), [
        { transform: 'translate(-50%, -50%) scale(.3)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.4 },
        { transform: 'translate(-50%, -50%) scale(1.15) rotate(6deg)', opacity: tier === 5 ? 0.9 : 0.35 },
      ], { duration: 1500, easing: EASE_OUT }).catch(() => undefined);
    }
    if (tier >= 4) void show.play(dark, [{ opacity: tier === 5 ? 0.86 : 0.55 }, { opacity: tier === 5 ? 0.45 : 0 }], { duration: 1300, easing: 'ease-in-out' }).catch(() => undefined);
    await show.wait(260);
    sfx.chime(tier);
    if (tier === 5 && !show.skipped) {
      for (let i = 0; i < 5; i++) {
        show.after(i * 260, () => burst({ kind: 'paper', x: window.innerWidth / 2, y: -20, count: 24, colors: GOLD, speed: 160, angle: Math.PI / 2, spread: 2, size: 7, life: 2.8, gravity: 260, jitterX: window.innerWidth }));
      }
    }
    await show.wait(420);
  }

  function reveal(fresh: boolean): void {
    const { grade, blessing, gradeDraws, sameGrade } = state();
    if (!grade) return;
    phase('done');
    const again = h('button', { class: 'btn hold', attrs: { type: 'button', 'data-testid': 'redraw-grade' } }, [h('span', { t: 'grade.again' })]);
    const title = h('h1', { class: 'who', t: `g.${grade}`, attrs: { tabindex: '-1', 'data-testid': 'grade-name' } });
    const words = `b.${grade}.${blessing}` as Key;
    panel.replaceChildren(
      ...(gradeDraws > 1 ? [h('p', { class: 'nth', t: 'grade.nth', vars: { n: gradeDraws } })] : []),
      title,
      h('p', { class: 'blessing', t: words, attrs: { 'data-testid': 'blessing' } }),
      ...(sameGrade ? [h('p', { class: 'same', t: 'grade.same' })] : []),
      h('div', { class: 'actions' }, [
        h('button', { class: 'btn primary', t: 'grade.next', attrs: { type: 'button', 'data-testid': 'to-license' }, on: { click: () => { sfx.tap(); dispatch({ type: 'next' }); go(); } } }),
        again,
      ]),
      h('p', { class: 'note', t: 'grade.againHint' }),
    );
    panel.classList.toggle('fresh', fresh);
    if (fresh) {
      title.focus({ preventScroll: true });
      announce(`${t(`g.${grade}`)}. ${t(words)}`);
    }
    release = hold([again], {
      ms: 1100,
      tapCompletes: false,
      onLevel: (level) => again.style.setProperty('--level', level.toFixed(3)),
      onDone: () => guard(tear()),
    });
  }

  /** 把鑑定書從中間撕開 */
  async function tear(): Promise<void> {
    phase('busy');
    show = new Show();
    if (reducedMotion()) show.skip();
    const sheet = find(rig, '.letter-in');
    const twin = sheet.cloneNode(true) as HTMLElement;
    sheet.after(twin);
    sheet.style.clipPath = 'polygon(0 0, 52% 0, 46% 18%, 54% 36%, 47% 55%, 55% 74%, 48% 100%, 0 100%)';
    twin.style.clipPath = 'polygon(52% 0, 100% 0, 100% 100%, 48% 100%, 55% 74%, 47% 55%, 54% 36%, 46% 18%)';
    sfx.tear();
    const c = centerOf(sheet);
    burst({ kind: 'paper', x: c.x, y: c.y, count: 30, colors: ['#fbfaf3', '#e6e3d4'], speed: 260, size: 5, life: 1.3, gravity: 500, jitterY: c.h * 0.8 });
    void show.play(dark, [{ opacity: getComputedStyle(dark).opacity }, { opacity: 0 }], { duration: 300 }).catch(() => undefined);
    await Promise.all([
      show.play(sheet, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-9%, 2%) rotate(-5deg)', opacity: 1, offset: 0.35 }, { transform: 'translate(-60%, 90%) rotate(-40deg)', opacity: 0 }], { duration: 1000, easing: 'ease-in' }),
      show.play(twin, [{ transform: 'none', opacity: 1 }, { transform: 'translate(9%, 2%) rotate(5deg)', opacity: 1, offset: 0.35 }, { transform: 'translate(60%, 100%) rotate(44deg)', opacity: 0 }], { duration: 1000, easing: 'ease-in' }),
    ]);
    delete rig.dataset['tier'];
    idle();
    find(panel, 'h1').focus({ preventScroll: true });
  }

  const current = state().grade;
  if (current) {
    build();
    show.skip();
    guard(open().then(() => {
      bind(find(rig, '.stamp b'), `g.${current}`);
      rig.dataset['tier'] = String(gradeOf(current).tier);
      find(rig, '.stamp').classList.add('set');
      reveal(false);
    }));
  } else {
    idle();
  }

  return () => {
    release();
    show.cancel();
    clearParticles();
  };
};
