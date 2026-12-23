import './styles/base.css';
import './styles/screens.css';
import { sceneSvg } from './art/scenes.ts';
import { svgUrl } from './art/portraits.ts';
import { setSound, sfx, soundOn } from './fx/audio.ts';
import { initParticles } from './fx/particles.ts';
import { reducedMotion } from './fx/show.ts';
import { HTML_LANG, LANGS, LANG_LABEL, bindLabel, getLang, initLang, onLangChange, setLang, t } from './i18n/index.ts';
import { find, h } from './lib/dom.ts';
import { loadFonts } from './lib/fonts.ts';
import type { Ctx, Screen } from './screens/context.ts';
import { factionScreen } from './screens/faction.ts';
import { gradeScreen } from './screens/grade.ts';
import { licenseScreen } from './screens/license.ts';
import { sorcererScreen } from './screens/sorcerer.ts';
import { STEPS, loadState, reduce, saveState, type Step } from './state.ts';

const SCREENS: Record<Step, Screen> = {
  faction: factionScreen,
  sorcerer: sorcererScreen,
  grade: gradeScreen,
  license: licenseScreen,
};

initLang();
let state = loadState();
let leave: () => void = () => undefined;

const scene = h('div', { class: 'scene', attrs: { 'aria-hidden': 'true' } });
const flood = h('div', { class: 'flood', attrs: { 'aria-hidden': 'true' } });
const live = h('p', { class: 'sr', attrs: { 'aria-live': 'polite' } });
const main = h('main', { attrs: { id: 'main' } });
const fx = h('canvas', { class: 'fx', attrs: { 'aria-hidden': 'true' } });

const langButtons = LANGS.map((lang) =>
  h('button', { attrs: { type: 'button', lang: HTML_LANG[lang], 'data-lang': lang }, on: { click: () => { sfx.tap(); setLang(lang); } } }, [LANG_LABEL[lang]]),
);
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="off" d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const sound = h('button', { class: 'sound', html: SPEAKER, attrs: { type: 'button' } });
const steps = h('ol', { class: 'steps', label: 'app.steps' }, STEPS.map((s) => h('li', { t: `step.${s}`, attrs: { 'data-step': s } })));

document.body.append(
  scene,
  h('header', { class: 'bar' }, [
    h('p', { class: 'brand', t: 'app.title' }),
    steps,
    h('div', { class: 'tools' }, [h('div', { class: 'langs', label: 'app.lang', attrs: { role: 'group' } }, langButtons), sound]),
  ]),
  main,
  h('footer', { class: 'foot', t: 'app.footer' }),
  flood,
  fx,
  live,
);
initParticles(fx);

function syncChrome(): void {
  document.title = t('app.title');
  langButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset['lang'] === getLang())));
  bindLabel(sound, soundOn() ? 'app.sound.on' : 'app.sound.off');
  sound.dataset['on'] = String(soundOn());
  const at = STEPS.indexOf(state.step);
  steps.querySelectorAll('li').forEach((li, i) => {
    li.dataset['state'] = i < at ? 'past' : i === at ? 'now' : 'next';
    if (i === at) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  });
}

function paintScene(): void {
  if (state.faction) document.body.dataset['faction'] = state.faction;
  else delete document.body.dataset['faction'];
  document.body.dataset['step'] = state.step;
  scene.style.backgroundImage = state.faction ? `url("${svgUrl(sceneSvg(state.faction))}")` : '';
}

const ctx: Ctx = {
  root: main,
  state: () => state,
  dispatch(action) {
    state = reduce(state, action);
    saveState(state);
  },
  go: (origin) => void go(origin),
  announce(text) {
    live.textContent = text;
  },
};

function mount(focus: boolean): void {
  leave();
  main.replaceChildren();
  paintScene();
  syncChrome();
  window.scrollTo(0, 0);
  leave = SCREENS[state.step](ctx);
  if (focus) main.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
}

let moving = false;
async function go(origin?: { x: number; y: number }): Promise<void> {
  if (moving) return;
  moving = true;
  try {
    if (reducedMotion()) {
      mount(true);
    } else if (origin && state.faction) {
      // 陣營的場景從點下去的地方漫開，蓋滿之後才換畫面
      flood.style.backgroundImage = `url("${svgUrl(sceneSvg(state.faction))}")`;
      flood.style.display = 'block';
      const at = `at ${origin.x}px ${origin.y}px`;
      const r = Math.hypot(window.innerWidth, window.innerHeight);
      await flood.animate([{ clipPath: `circle(0px ${at})` }, { clipPath: `circle(${r}px ${at})` }], { duration: 640, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }).finished;
      mount(true);
      await main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }).finished;
      flood.getAnimations().forEach((a) => a.cancel());
      flood.style.display = 'none';
    } else {
      await main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished;
      mount(true);
      main.getAnimations({ subtree: false }).forEach((a) => a.cancel());
      main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
    }
  } finally {
    moving = false;
  }
}

sound.addEventListener('click', () => {
  setSound(!soundOn());
  syncChrome();
  sfx.tap();
});
onLangChange(() => {
  void loadFonts(getLang());
  syncChrome();
});

void loadFonts(getLang());
mount(false);
// 給測試和除錯看目前載入完成
find(document, 'body').dataset['ready'] = 'true';
