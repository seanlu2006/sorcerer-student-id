/** 音效全部用 Web Audio 即時合成，沒有音檔。 */

const KEY = 'sorcerer-id/sound';
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = true;

try {
  enabled = localStorage.getItem(KEY) !== 'off';
} catch {
  // 讀不到就當作開啟
}

export function soundOn(): boolean {
  return enabled;
}

export function setSound(on: boolean): void {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // 存不了就只在這次有效
  }
  if (out && ctx) out.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.02);
}

/** 瀏覽器規定要有使用者操作才能出聲，所以在第一次按下時才建立。 */
function ready(): { c: AudioContext; o: GainNode; n: AudioBuffer } | null {
  if (!enabled || typeof AudioContext === 'undefined' || !navigator.userActivation?.hasBeenActive) return null;
  if (!ctx || !out || !noise) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  return { c: ctx, o: out, n: noise };
}

function tone(freq: number, to: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0): void {
  const a = ready();
  if (!a) return;
  const t0 = a.c.currentTime + delay;
  const osc = a.c.createOscillator();
  const gain = a.c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(a.o);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function hiss(from: number, to: number, dur: number, vol: number, q = 1, delay = 0, type: BiquadFilterType = 'bandpass'): void {
  const a = ready();
  if (!a) return;
  const t0 = a.c.currentTime + delay;
  const src = a.c.createBufferSource();
  src.buffer = a.n;
  src.loop = true;
  const filter = a.c.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const gain = a.c.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.03, dur / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(a.o);
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + dur + 0.02);
}

const SCALE = [523.25, 587.33, 698.46, 783.99, 880, 1046.5, 1174.66, 1396.91];

export const sfx = {
  tap: () => tone(420, 300, 0.07, 0.12, 'triangle'),
  chalk: () => hiss(2600, 3600, 0.09, 0.2, 3),
  clunk: () => {
    tone(150, 70, 0.16, 0.5, 'square');
    hiss(1800, 500, 0.08, 0.35, 2);
    tone(1240, 1180, 0.4, 0.07);
  },
  crackle: () => hiss(900 + Math.random() * 1800, 500, 0.05, 0.22, 4),
  whoosh: () => hiss(300, 2400, 0.45, 0.35, 1.2),
  flip: () => hiss(900, 3200, 0.22, 0.3, 1.5),
  slash: () => {
    hiss(7000, 1200, 0.2, 0.5, 0.8, 0, 'highpass');
    tone(2400, 500, 0.14, 0.08, 'sawtooth');
  },
  sink: () => tone(220, 50, 0.7, 0.3),
  tear: () => {
    hiss(1500, 4200, 0.32, 0.45, 0.9);
    hiss(700, 2600, 0.3, 0.25, 2, 0.05);
  },
  crack: () => {
    hiss(3000, 800, 0.1, 0.5, 1.4);
    tone(300, 90, 0.12, 0.3, 'triangle');
  },
  paper: () => hiss(1200, 2600, 0.3, 0.2, 0.8),
  tick: () => tone(980, 860, 0.035, 0.12, 'square'),
  heart: () => {
    tone(74, 44, 0.2, 0.7);
    tone(64, 40, 0.24, 0.5, 'sine', 0.22);
  },
  stamp: () => {
    tone(130, 38, 0.3, 0.9);
    hiss(700, 160, 0.14, 0.6, 0.7, 0, 'lowpass');
  },
  /** 揭曉音，等級越高音階越長 */
  chime: (tier: number) => {
    const count = 3 + tier;
    for (let i = 0; i < count; i++) {
      const f = SCALE[i % SCALE.length] ?? 523;
      tone(f, f, 0.9, 0.13, 'sine', i * 0.075);
      tone(f * 2, f * 2, 0.5, 0.04, 'triangle', i * 0.075);
    }
  },
};
