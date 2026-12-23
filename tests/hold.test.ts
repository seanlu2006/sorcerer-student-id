import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hold } from '../src/fx/hold.ts';

describe('按住蓄力', () => {
  let button: HTMLButtonElement;
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    button = document.createElement('button');
    document.body.append(button);
  });
  afterEach(() => {
    vi.useRealTimers();
    button.remove();
  });
  const down = () => button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, bubbles: true }));
  const up = () => window.dispatchEvent(new MouseEvent('pointerup'));

  it('抽選：輕點一下也會自己充滿', () => {
    const done = vi.fn();
    hold([button], { ms: 1000, tapCompletes: true, onDone: done });
    down();
    up();
    vi.advanceTimersByTime(900);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(700);
    expect(done).toHaveBeenCalledOnce();
  });
  it('重抽：中途放開會退回去，按到底才算', () => {
    const done = vi.fn();
    const levels: number[] = [];
    hold([button], { ms: 1000, tapCompletes: false, onLevel: (l) => levels.push(l), onDone: done });
    down();
    vi.advanceTimersByTime(600);
    up();
    vi.advanceTimersByTime(2000);
    expect(done).not.toHaveBeenCalled();
    expect(levels.at(-1)).toBe(0);
    down();
    vi.advanceTimersByTime(1100);
    expect(done).toHaveBeenCalledOnce();
  });
  it('輔助科技只送 click 也能觸發，而且只觸發一次', () => {
    const done = vi.fn();
    hold([button], { ms: 1000, tapCompletes: false, onDone: done });
    button.click();
    button.click();
    expect(done).toHaveBeenCalledOnce();
  });
  it('鍵盤按住空白鍵等同按住', () => {
    const done = vi.fn();
    hold([button], { ms: 500, tapCompletes: false, onDone: done });
    button.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    vi.advanceTimersByTime(600);
    expect(done).toHaveBeenCalledOnce();
  });
});
