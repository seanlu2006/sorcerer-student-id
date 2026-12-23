/**
 * 按住蓄力。
 * tapCompletes 為真時，輕點一下也會自己充滿（只是慢一點），不會逼人長按。
 * 為假時必須按到底，用在重抽這種要想一下的動作。
 */
export interface HoldOptions {
  ms: number;
  tapCompletes: boolean;
  onLevel?: (level: number) => void;
  onStart?: () => void;
  onDone: () => void;
}

export function hold(targets: readonly HTMLElement[], o: HoldOptions): () => void {
  const abort = new AbortController();
  const { signal } = abort;
  let held = false;
  let started = false;
  let level = 0;
  let raf = 0;
  let last = 0;

  const finish = () => {
    abort.abort();
    cancelAnimationFrame(raf);
    o.onLevel?.(1);
    o.onDone();
  };

  const tick = (now: number) => {
    raf = 0;
    // 上限只防切到背景再回來時一次跳滿；太小的話，慢的手機要按很久
    const dt = Math.min(250, now - last);
    last = now;
    if (held) level += dt / o.ms;
    else if (o.tapCompletes) level += dt / (o.ms * 1.35);
    else level -= dt / (o.ms * 0.4);
    if (level >= 1) {
      finish();
      return;
    }
    level = Math.max(0, level);
    o.onLevel?.(level);
    if (held || o.tapCompletes || level > 0) raf = requestAnimationFrame(tick);
    else started = false;
  };

  const press = () => {
    held = true;
    if (!started) {
      started = true;
      o.onStart?.();
    }
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const release = () => {
    held = false;
  };

  for (const el of targets) {
    el.addEventListener('pointerdown', (e) => e.button === 0 && press(), { signal });
    el.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) press();
    }, { signal });
    el.addEventListener('keyup', release, { signal });
    el.addEventListener('blur', release, { signal });
    // 螢幕報讀器和切換控制只會送 click，沒有按住這回事，直接算完成
    el.addEventListener('click', (e) => {
      if (e.detail === 0 && !started) {
        started = true;
        o.onStart?.();
        finish();
      }
    }, { signal });
  }
  window.addEventListener('pointerup', release, { signal });
  window.addEventListener('pointercancel', release, { signal });

  return () => {
    abort.abort();
    cancelAnimationFrame(raf);
  };
}
