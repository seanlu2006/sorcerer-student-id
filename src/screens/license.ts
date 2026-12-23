import { displayName, renderCard, renderShare, type LicenseData } from '../card/render.ts';
import type { FactionId, GradeId, SorcererId } from '../data/types.ts';
import { sfx } from '../fx/audio.ts';
import { SPARKS } from '../art/scenes.ts';
import { crestSvg } from '../art/crests.ts';
import { gradeOf } from '../data/game.ts';
import { burst, centerOf, clearParticles } from '../fx/particles.ts';
import { Cancelled, Show, reducedMotion } from '../fx/show.ts';
import { bind, getLang, onLangChange, t, type Key } from '../i18n/index.ts';
import { AvatarFailure, fetchAvatar, squarePhoto } from '../lib/avatar.ts';
import { find, h } from '../lib/dom.ts';
import { parseHandle } from '../lib/handle.ts';
import { formatDate, makeSerial } from '../lib/serial.ts';
import { download, shareToX } from '../lib/share.ts';
import { publicUrl } from '../lib/shareText.ts';
import type { Screen } from './context.ts';

const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
const UPLOAD = 'upload';

export const licenseScreen: Screen = ({ root, state, dispatch, go, announce }) => {
  const faction = state().faction as FactionId;
  const sorcerer = state().sorcerer as SorcererId;
  const grade = state().grade as GradeId;
  const show = new Show();
  const leaving = new AbortController();

  const holder = h('div', { class: 'holder' });
  const stampMark = h('div', { class: 'approve', html: crestSvg(faction), attrs: { 'aria-hidden': 'true' } });
  const tilt = h('div', { class: 'tilt' }, [holder, h('div', { class: 'holo', attrs: { 'aria-hidden': 'true' } }), stampMark]);
  const hang = h('div', { class: 'hang' }, [h('div', { class: 'strap', attrs: { 'aria-hidden': 'true' } }), tilt]);
  hang.dataset['tier'] = String(gradeOf(grade).tier);
  const panel = h('div', { class: 'panel' });
  const section = h('section', { class: 'draw license' }, [h('div', { class: 'stage' }, [hang]), panel]);
  root.append(section);

  let blob: Blob | null = null;
  let renderNo = 0;
  /** 證件沒畫成功時要讓玩家知道，不能只是按鈕一直不能按 */
  let broken = false;
  /** 這個帳號已經抓失敗過，就不再擋核發 */
  let failedFor: string | null = null;

  const data = (): LicenseData => {
    const s = state();
    return { lang: getLang(), faction, sorcerer, grade, blessing: s.blessing, name: s.name, handle: s.handle, avatar: s.avatar, serial: s.serial, issuedAt: s.issuedAt };
  };

  async function redraw(): Promise<void> {
    try {
      broken = false;
      await paint();
    } catch {
      broken = true;
      reportBroken();
    }
  }

  function reportBroken(): void {
    const message = panel.querySelector<HTMLElement>('.message');
    if (!broken || !message) return;
    message.dataset['kind'] = 'error';
    bind(message, 'err.card');
  }

  async function paint(): Promise<void> {
    const no = ++renderNo;
    const d = data();
    blob = null;
    syncButtons();
    const card = await renderCard(d);
    if (no !== renderNo || leaving.signal.aborted) return;
    card.setAttribute('role', 'img');
    card.setAttribute('data-testid', 'license-card');
    card.setAttribute('data-lang', d.lang);
    card.setAttribute('aria-label', t('lic.alt', {
      name: displayName(d),
      handle: d.handle ? `@${d.handle}` : t('card.nohandle'),
      faction: t(`f.${faction}.name`),
      sorcerer: t(`s.${sorcerer}.name`),
      grade: t(`g.${grade}`),
      serial: d.serial ?? t('card.pending'),
      date: d.issuedAt === null ? t('card.pending') : formatDate(d.issuedAt, d.lang),
    }));
    holder.replaceChildren(card);
    if (d.serial) {
      const next = await renderShare(d);
      if (no !== renderNo) return;
      blob = next;
      syncButtons();
    }
  }

  function syncButtons(): void {
    panel.querySelectorAll<HTMLButtonElement>('[data-needs-png]').forEach((b) => {
      b.disabled = blob === null;
    });
  }

  let timer = 0;
  const redrawSoon = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => void redraw(), 140);
  };

  // ── 填資料 ──────────────────────────────
  function form(): void {
    section.dataset['phase'] = 'idle';
    const s = state();
    const message = h('p', { class: 'message', attrs: { role: 'status', 'data-testid': 'photo-status' } });
    const say = (key: Key | null, kind: 'ok' | 'error' | 'busy' = 'ok') => {
      message.dataset['kind'] = kind;
      if (key) bind(message, key);
      else {
        message.textContent = '';
        message.removeAttribute('data-t');
      }
      section.classList.toggle('needs-upload', kind === 'error' && key !== 'err.handle');
    };

    const handleInput = h('input', {
      attrs: { id: 'handle', name: 'handle', type: 'text', inputmode: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', maxlength: '80', placeholder: '@', 'aria-describedby': 'handle-hint' },
    });
    handleInput.value = s.handle ? `@${s.handle}` : '';
    const nameInput = h('input', { attrs: { id: 'name', name: 'name', type: 'text', autocomplete: 'off', maxlength: '24', 'aria-describedby': 'name-hint' } });
    nameInput.value = s.name;
    const fetchBtn = h('button', { class: 'btn', t: 'lic.fetch', attrs: { type: 'button', 'data-testid': 'fetch-avatar' } });
    const file = h('input', { class: 'sr', attrs: { id: 'photo', type: 'file', accept: 'image/*', 'data-testid': 'upload' } });
    const issueBtn = h('button', { class: 'btn primary', attrs: { type: 'submit', 'data-testid': 'issue' } }, [h('span', { t: 'lic.issue' })]);

    /** 回傳帳號；空白回空字串；不合規則回 null 並顯示錯誤 */
    const readHandle = (): string | null => {
      const raw = handleInput.value.trim();
      const parsed = raw === '' || raw === '@' ? '' : parseHandle(raw);
      handleInput.setAttribute('aria-invalid', String(parsed === null));
      if (parsed === null) {
        say('err.handle', 'error');
        handleInput.focus();
      }
      return parsed;
    };

    const pull = async (handle: string): Promise<boolean> => {
      fetchBtn.disabled = issueBtn.disabled = true;
      say('lic.fetching', 'busy');
      try {
        const avatar = await fetchAvatar(handle, leaving.signal);
        failedFor = null;
        dispatch({ type: 'photo', avatar, from: handle });
        say('lic.fetched');
        sfx.flip();
        await redraw();
        return true;
      } catch (e) {
        if (leaving.signal.aborted) return false;
        failedFor = handle;
        // 舊帳號的頭貼不能留在新帳號的證件上
        if (state().avatar !== null && state().avatarFrom !== UPLOAD && state().avatarFrom !== handle) {
          dispatch({ type: 'photo', avatar: null, from: null });
          void redraw();
        }
        say(`err.${e instanceof AvatarFailure ? e.reason : 'network'}`, 'error');
        return false;
      } finally {
        fetchBtn.disabled = issueBtn.disabled = false;
      }
    };

    handleInput.addEventListener('input', () => {
      handleInput.removeAttribute('aria-invalid');
      dispatch({ type: 'profile', handle: parseHandle(handleInput.value) ?? '' });
      redrawSoon();
    });
    nameInput.addEventListener('input', () => {
      dispatch({ type: 'profile', name: nameInput.value });
      redrawSoon();
    });
    fetchBtn.addEventListener('click', () => {
      const handle = readHandle();
      if (handle) void pull(handle);
      else if (handle === '') {
        say('err.handle', 'error');
        handleInput.focus();
      }
    });
    file.addEventListener('change', () => {
      const picked = file.files?.[0];
      if (!picked) return;
      void squarePhoto(picked)
        .then((avatar) => {
          dispatch({ type: 'photo', avatar, from: UPLOAD });
          say('lic.uploaded');
          sfx.flip();
          return redraw();
        })
        .catch(() => say('err.image', 'error'))
        .finally(() => {
          file.value = '';
        });
    });

    const body = h('form', { class: 'form', attrs: { novalidate: '' } }, [
      h('div', { class: 'field' }, [
        h('label', { t: 'lic.handle', attrs: { for: 'handle' } }),
        h('div', { class: 'row' }, [handleInput, fetchBtn]),
        message,
        h('p', { class: 'note', t: 'lic.handleHint', attrs: { id: 'handle-hint' } }),
      ]),
      h('div', { class: 'field upload' }, [
        file,
        h('label', { class: 'btn file', t: 'lic.upload', attrs: { for: 'photo' } }),
        h('span', { class: 'note', t: 'lic.uploadHint' }),
      ]),
      h('div', { class: 'field' }, [
        h('label', { t: 'lic.name', attrs: { for: 'name' } }),
        nameInput,
        h('p', { class: 'note', t: 'lic.nameHint', attrs: { id: 'name-hint' } }),
      ]),
      h('div', { class: 'actions' }, [issueBtn]),
    ]);
    body.addEventListener('submit', (e) => {
      e.preventDefault();
      void (async () => {
        const handle = readHandle();
        if (handle === null) return;
        const from = state().avatarFrom;
        const mustPull = handle !== '' && from !== UPLOAD && from !== handle && failedFor !== handle;
        // 帳號清空了，就不要留著上一個帳號的頭貼
        if (handle === '' && from !== null && from !== UPLOAD) dispatch({ type: 'photo', avatar: null, from: null });
        // 抓失敗會停在這裡說明原因；再按一次就不貼照片直接核發
        if (mustPull && !(await pull(handle))) return;
        issueBtn.disabled = true;
        bind(find(issueBtn, 'span'), 'lic.issuing');
        await issue(handle);
      })().catch((e: unknown) => {
        if (!(e instanceof Cancelled)) throw e;
      });
    });
    panel.replaceChildren(h('h1', { t: 'lic.title', attrs: { tabindex: '-1' } }), body);
  }

  // ── 核發 ───────────────────────────────
  async function issue(handle: string): Promise<void> {
    clearTimeout(timer);
    const at = Date.now();
    const s = state();
    dispatch({ type: 'profile', handle });
    dispatch({ type: 'issued', at, serial: makeSerial(faction, at, `${handle}|${s.name}|${sorcerer}|${grade}`) });
    section.dataset['phase'] = 'busy';
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    if (!reducedMotion()) {
      await show.wait(260);
      await show.play(stampMark, [
        { transform: 'translate(-50%,-50%) scale(3) rotate(14deg)', opacity: 0 },
        { transform: 'translate(-50%,-50%) scale(1.7) rotate(4deg)', opacity: 1, offset: 0.45 },
        { transform: 'translate(-50%,-50%) scale(1) rotate(-7deg)', opacity: 1 },
      ], { duration: 420, easing: 'cubic-bezier(.7,0,1,.6)' });
    }
    sfx.stamp();
    const c = centerOf(stampMark);
    await redraw();
    burst({ kind: 'paper', x: c.x, y: c.y, count: 60, colors: SPARKS[faction], speed: 640, size: 7, life: 2, gravity: 420 });
    void show.play(stampMark, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).catch(() => undefined);
    if (!reducedMotion()) {
      void show.play(hang, [
        { transform: 'rotate(0deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-2.8deg)' },
        { transform: 'rotate(1.6deg)' }, { transform: 'rotate(-.7deg)' }, { transform: 'rotate(0deg)' },
      ], { duration: 1900, easing: 'ease-in-out' }).catch(() => undefined);
    }
    sfx.chime(4);
    done(true);
  }

  function done(fresh: boolean): void {
    section.dataset['phase'] = 'done';
    const message = h('p', { class: 'message', attrs: { role: 'status', 'data-testid': 'share-status' } });
    const extra = h('p', { class: 'extra' });
    const say = (key: Key, kind: 'ok' | 'error' = 'ok') => {
      message.dataset['kind'] = kind;
      bind(message, key);
    };
    const filename = () => `sorcerer-id-${state().serial ?? 'card'}.png`;
    const shareText = () => {
      const text = t('share.text', {
        faction: t(`f.${faction}.name`),
        grade: t(`g.${grade}`),
        sorcerer: t(`s.${sorcerer}.name`),
        blessing: t(`b.${grade}.${state().blessing}` as Key),
      });
      const url = publicUrl(window.location);
      return url ? `${text}\n${url}` : text;
    };

    const share = h('button', { class: 'btn primary', t: 'lic.share', attrs: { type: 'button', 'data-needs-png': '', 'data-testid': 'share' } });
    share.addEventListener('click', () => {
      if (!blob) return;
      sfx.tap();
      extra.replaceChildren();
      shareToX(blob, shareText(), filename()).then((r) => {
        if (r.kind === 'cancelled') return;
        if (r.kind === 'sheet') {
          say('share.sheet');
          return;
        }
        say(r.kind === 'copied' ? 'share.copied' : 'share.saved');
        if (r.blocked) {
          extra.append(h('span', { t: 'share.blocked' }), ' ', h('a', { t: 'share.open', attrs: { href: r.url, target: '_blank', rel: 'noopener' } }));
        }
      }).catch(() => say('share.failed', 'error'));
    });
    const save = h('button', { class: 'btn', t: 'lic.download', attrs: { type: 'button', 'data-needs-png': '', 'data-testid': 'download' } });
    save.addEventListener('click', () => {
      if (!blob) return;
      sfx.paper();
      download(blob, filename());
      say('dl.done');
    });

    const title = h('h1', { t: 'lic.done', attrs: { tabindex: '-1', 'data-testid': 'issued' } });
    panel.replaceChildren(
      title,
      h('p', { class: 'blessing', t: `b.${grade}.${state().blessing}` as Key }),
      h('div', { class: 'actions' }, [share, save]),
      message,
      extra,
      h('div', { class: 'actions minor' }, [
        h('button', { class: 'btn quiet', t: 'lic.edit', attrs: { type: 'button', 'data-testid': 'edit' }, on: { click: () => { dispatch({ type: 'edit' }); form(); void redraw(); } } }),
        h('button', { class: 'btn quiet', t: 'lic.restart', attrs: { type: 'button', 'data-testid': 'restart' }, on: { click: () => { dispatch({ type: 'restart' }); go(); } } }),
      ]),
    );
    syncButtons();
    reportBroken();
    if (fresh) {
      title.focus({ preventScroll: true });
      announce(t('lic.done'));
    }
  }

  // 滑鼠移過時證件微微傾斜，高等級有燙箔反光
  hang.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const r = tilt.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tilt.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    tilt.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    tilt.style.setProperty('--shine', `${((x + 0.5) * 100).toFixed(1)}%`);
  });
  hang.addEventListener('pointerleave', () => {
    tilt.style.removeProperty('--ry');
    tilt.style.removeProperty('--rx');
  });

  const off = onLangChange(() => void redraw());
  if (state().serial) done(false);
  else form();
  void redraw();
  if (!reducedMotion()) {
    void show.play(hang, [
      { transform: 'translateY(-110%) rotate(-7deg)' }, { transform: 'translateY(0) rotate(4deg)', offset: 0.45 },
      { transform: 'rotate(-2deg)', offset: 0.7 }, { transform: 'rotate(0deg)' },
    ], { duration: 1300, easing: EASE_OUT }).catch(() => undefined);
  }

  return () => {
    off();
    clearTimeout(timer);
    leaving.abort();
    renderNo++;
    show.cancel();
    clearParticles();
  };
};
