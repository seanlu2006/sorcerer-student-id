/** 一段演出。可以跳過，也可以在離開畫面時整段取消。 */
export class Cancelled extends Error {}

export class Show {
  private readonly anims = new Set<Animation>();
  private readonly waiters = new Set<() => void>();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private skipping = false;
  private dead = false;

  get skipped(): boolean {
    return this.skipping;
  }

  async play(el: Element, frames: Keyframe[] | PropertyIndexedKeyframes, options: KeyframeAnimationOptions): Promise<void> {
    this.check();
    const anim = el.animate(frames, { fill: 'both', ...options });
    this.anims.add(anim);
    if (this.skipping) anim.finish();
    try {
      await anim.finished;
    } catch {
      // 動畫被取消時 finished 會 reject，下面的 check 會處理
    }
    this.anims.delete(anim);
    this.check();
  }

  async wait(ms: number): Promise<void> {
    this.check();
    if (!this.skipping) {
      await new Promise<void>((resolve) => {
        const done = () => {
          clearTimeout(timer);
          this.waiters.delete(done);
          resolve();
        };
        const timer = setTimeout(done, ms);
        this.waiters.add(done);
      });
    }
    this.check();
  }

  /** 排一個不擋流程的小效果，離開畫面時會一起取消 */
  after(ms: number, run: () => void): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
  }

  /** 直接跳到結果 */
  skip(): void {
    this.skipping = true;
    this.flush();
  }

  cancel(): void {
    this.dead = true;
    this.timers.forEach((t) => clearTimeout(t));
    this.flush();
  }

  private flush(): void {
    this.anims.forEach((a) => a.finish());
    [...this.waiters].forEach((w) => w());
  }

  private check(): void {
    if (this.dead) throw new Cancelled();
  }
}

const query = window.matchMedia('(prefers-reduced-motion: reduce)');
export function reducedMotion(): boolean {
  return query.matches;
}
