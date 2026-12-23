import { crestSvg } from '../art/crests.ts';
import { portraitSvg, svgUrl } from '../art/portraits.ts';
import { sceneSvg } from '../art/scenes.ts';
import { FACTIONS, ROSTER } from '../data/game.ts';
import type { FactionId } from '../data/types.ts';
import { sfx } from '../fx/audio.ts';
import { h } from '../lib/dom.ts';
import type { Screen } from './context.ts';

export const factionScreen: Screen = ({ root, dispatch, go }) => {
  const choose = (id: FactionId, e: Event) => {
    sfx.whoosh();
    dispatch({ type: 'chooseFaction', faction: id });
    const mouse = e as MouseEvent;
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    // 用鍵盤選的時候 clientX 是 0，改從面板中心展開
    go(mouse.detail === 0 ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : { x: mouse.clientX, y: mouse.clientY });
  };

  const panels = FACTIONS.map((id) => {
    const cast = ROSTER[id].slice(0, 3).map((s) => `<img src="${svgUrl(portraitSvg(id, s, true))}" alt="" draggable="false">`).join('');
    const button = h('button', { class: 'side', attrs: { type: 'button', 'data-faction': id }, on: { click: (e) => choose(id, e) } }, [
      h('span', { class: 'side-scene', html: `<img src="${svgUrl(sceneSvg(id))}" alt="" draggable="false">` }),
      h('span', { class: 'side-cast', html: cast }),
      h('span', { class: 'side-crest', html: crestSvg(id) }),
      h('span', { class: 'side-text' }, [
        h('span', { class: 'side-name', t: `f.${id}.name` }),
        h('span', { class: 'side-line', t: `f.${id}.line` }),
      ]),
    ]);
    return button;
  });

  root.append(
    h('section', { class: 'pick' }, [
      h('div', { class: 'pick-head' }, [
        h('h1', { t: 'faction.title', attrs: { tabindex: '-1' } }),
        h('p', { class: 'lead', t: 'app.lead' }),
      ]),
      h('div', { class: 'sides' }, panels),
    ]),
  );
  return () => undefined;
};
