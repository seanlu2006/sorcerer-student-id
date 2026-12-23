import { bind, t } from '../i18n/index.ts';
import type { FactionId } from '../data/types.ts';
import { sfx } from '../fx/audio.ts';
import { hold } from '../fx/hold.ts';
import { clearParticles } from '../fx/particles.ts';
import { Cancelled, Show, reducedMotion } from '../fx/show.ts';
import { find, h } from '../lib/dom.ts';
import { drawSorcerer } from '../lib/draw.ts';
import { CEREMONIES } from './ceremonies.ts';
import type { Screen } from './context.ts';

export const sorcererScreen: Screen = ({ root, state, dispatch, go, announce }) => {
  const faction = state().faction as FactionId;
  const act = CEREMONIES[faction];
  let show = new Show();
  let release: () => void = () => undefined;

  const rig = h('div', { class: `rig rig-${faction}` });
  const panel = h('div', { class: 'panel' });
  const section = h('section', { class: 'draw' }, [h('div', { class: 'stage' }, [rig]), panel]);
  root.append(section);

  const phase = (name: 'idle' | 'busy' | 'done') => {
    section.dataset['phase'] = name;
  };
  const guard = (job: Promise<void>) => {
    job.catch((e: unknown) => {
      if (!(e instanceof Cancelled)) throw e;
    });
  };

  function idle(): void {
    phase('idle');
    act.build(rig);
    act.charge(rig, 0);
    const start = h('button', { class: 'btn primary', attrs: { type: 'button', 'data-testid': 'draw-sorcerer' } }, [h('span', { t: 'draw.start' })]);
    const draws = state().sorcererDraws;
    panel.replaceChildren(
      ...(draws > 0 ? [h('p', { class: 'nth', t: 'draw.nth', vars: { n: draws + 1 } })] : []),
      h('h1', { t: `draw.${faction}.title`, attrs: { tabindex: '-1' } }),
      h('p', { class: 'hint', t: `draw.${faction}.hint` }),
      h('div', { class: 'actions' }, [
        start,
        ...(draws === 0
          ? [h('button', { class: 'btn quiet', t: 'draw.changeFaction', attrs: { type: 'button' }, on: { click: () => { dispatch({ type: 'restart' }); go(); } } })]
          : []),
      ]),
    );
    release = hold([rig, start], {
      ms: 1500,
      tapCompletes: true,
      onStart: () => {
        section.classList.add('charging');
        bind(find(start, 'span'), 'draw.busy');
      },
      onLevel: (level) => {
        start.style.setProperty('--level', level.toFixed(3));
        act.charge(rig, level);
      },
      onDone: () => guard(summon()),
    });
  }

  async function summon(): Promise<void> {
    phase('busy');
    section.classList.remove('charging');
    const skip = h('button', { class: 'btn quiet', t: 'draw.skip', attrs: { type: 'button', 'data-testid': 'skip' }, on: { click: () => show.skip() } });
    panel.replaceChildren(h('p', { class: 'hint', t: 'draw.busy' }), h('div', { class: 'actions' }, [skip]));

    const id = drawSorcerer(faction, Math.random, state().sorcerer ?? undefined);
    show = new Show();
    if (reducedMotion()) show.skip();
    await act.reveal(rig, id, show);
    dispatch({ type: 'sorcererDrawn', sorcerer: id });
    sfx.chime(2);
    reveal(true);
  }

  function reveal(fresh: boolean): void {
    const { sorcerer: id, sorcererDraws } = state();
    if (!id) return;
    phase('done');
    const again = h('button', { class: 'btn hold', attrs: { type: 'button', 'data-testid': 'redraw-sorcerer' } }, [h('span', { t: 'draw.again' })]);
    const name = h('h1', { class: 'who', t: `s.${id}.name`, attrs: { tabindex: '-1', 'data-testid': 'sorcerer-name' } });
    panel.replaceChildren(
      ...(sorcererDraws > 1 ? [h('p', { class: 'nth', t: 'draw.nth', vars: { n: sorcererDraws } })] : []),
      name,
      h('p', { class: 'role', t: `s.${id}.title` }),
      h('p', { class: 'intro', t: `s.${id}.intro` }),
      h('blockquote', { t: `s.${id}.quote` }),
      h('div', { class: 'actions' }, [
        h('button', { class: 'btn primary', t: 'draw.next', attrs: { type: 'button', 'data-testid': 'to-grade' }, on: { click: () => { sfx.tap(); dispatch({ type: 'next' }); go(); } } }),
        again,
      ]),
      h('p', { class: 'note', t: 'draw.againHint' }),
    );
    panel.classList.toggle('fresh', fresh);
    if (fresh) {
      name.focus({ preventScroll: true });
      announce(`${t(`s.${id}.name`)}. ${t(`s.${id}.quote`)}`);
    }
    release = hold([again], {
      ms: 1100,
      tapCompletes: false,
      onLevel: (level) => again.style.setProperty('--level', level.toFixed(3)),
      onDone: () => guard(farewell()),
    });
  }

  async function farewell(): Promise<void> {
    const id = state().sorcerer;
    if (!id) return;
    phase('busy');
    show = new Show();
    const quiet = reducedMotion();
    panel.replaceChildren(
      h('p', { class: 'role', t: `s.${id}.name` }),
      h('blockquote', { class: 'bye', t: `s.${id}.bye`, attrs: { 'data-testid': 'farewell' } }),
      h('div', { class: 'actions' }, [h('button', { class: 'btn quiet', t: 'draw.forward', attrs: { type: 'button', 'data-testid': 'skip' }, on: { click: () => show.skip() } })]),
    );
    announce(t(`s.${id}.bye`));
    await show.wait(1500);
    if (quiet) show.skip();
    await act.dismiss(rig, show);
    idle();
    find(panel, 'h1').focus({ preventScroll: true });
  }

  const current = state().sorcerer;
  if (current) {
    // 重新整理後回到已經抽好的結果，不重播演出
    act.build(rig);
    act.charge(rig, 1);
    show.skip();
    guard(act.reveal(rig, current, show).then(() => reveal(false)));
  } else {
    idle();
  }

  return () => {
    release();
    show.cancel();
    clearParticles();
  };
};
