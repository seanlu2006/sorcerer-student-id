import { reducedMotion } from './show.ts';

/** 全螢幕粒子層。沒有粒子時不跑迴圈，不吃電。 */

type Kind = 'dust' | 'shard' | 'ember' | 'paper';

interface Particle {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spin: number;
  angle: number;
  life: number;
  max: number;
  color: string;
  gravity: number;
  drag: number;
}

const MAX = 420;
let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let list: Particle[] = [];
let raf = 0;
let last = 0;

export function initParticles(target: HTMLCanvasElement): void {
  canvas = target;
  ctx = target.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
}

function resize(): void {
  if (!canvas || !ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

export interface Burst {
  kind: Kind;
  x: number;
  y: number;
  count: number;
  colors: readonly string[];
  speed?: number;
  /** 噴發方向（弧度）與散開角度 */
  angle?: number;
  spread?: number;
  size?: number;
  life?: number;
  gravity?: number;
  /** 起點隨機偏移 */
  jitterX?: number;
  jitterY?: number;
}

export function burst(b: Burst): void {
  if (reducedMotion() || !ctx) return;
  const { speed = 260, angle = -Math.PI / 2, spread = Math.PI * 2, size = 6, life = 1.1, gravity = 0, jitterX = 0, jitterY = 0 } = b;
  for (let i = 0; i < b.count && list.length < MAX; i++) {
    const a = angle + (Math.random() - 0.5) * spread;
    const v = speed * (0.25 + Math.random() * 0.75);
    const max = life * (0.6 + Math.random() * 0.7);
    list.push({
      kind: b.kind,
      x: b.x + (Math.random() - 0.5) * jitterX,
      y: b.y + (Math.random() - 0.5) * jitterY,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      size: size * (0.5 + Math.random()),
      spin: (Math.random() - 0.5) * 9,
      angle: Math.random() * Math.PI * 2,
      life: max,
      max,
      color: b.colors[Math.floor(Math.random() * b.colors.length)] ?? '#fff',
      gravity,
      drag: b.kind === 'paper' ? 1.6 : b.kind === 'dust' ? 2.4 : 1.1,
    });
  }
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

export function clearParticles(): void {
  list = [];
}

function tick(now: number): void {
  if (!ctx) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  list = list.filter((p) => (p.life -= dt) > 0);
  for (const p of list) {
    const damp = Math.exp(-p.drag * dt);
    p.vx *= damp;
    p.vy = p.vy * damp + p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    draw(ctx, p);
  }
  ctx.globalAlpha = 1;
  raf = list.length > 0 ? requestAnimationFrame(tick) : 0;
}

function draw(c: CanvasRenderingContext2D, p: Particle): void {
  const t = p.life / p.max;
  c.globalAlpha = Math.min(1, t * 1.8);
  c.fillStyle = p.color;
  if (p.kind === 'dust') {
    c.globalAlpha *= 0.55;
    c.beginPath();
    c.arc(p.x, p.y, p.size * (1.6 - t * 0.6), 0, Math.PI * 2);
    c.fill();
    return;
  }
  if (p.kind === 'ember') {
    const s = p.size * t;
    c.beginPath();
    c.ellipse(p.x + Math.sin(p.angle) * 6, p.y, s * 0.55, s, 0, 0, Math.PI * 2);
    c.fill();
    return;
  }
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.angle);
  if (p.kind === 'shard') {
    c.beginPath();
    c.moveTo(-p.size, p.size * 0.5);
    c.lineTo(p.size * 1.3, 0);
    c.lineTo(-p.size * 0.4, -p.size * 0.7);
    c.fill();
  } else {
    c.scale(1, Math.cos(p.angle * 2.3));
    c.fillRect(-p.size * 0.6, -p.size, p.size * 1.2, p.size * 2);
  }
  c.restore();
}

export function centerOf(el: Element): { x: number; y: number; w: number; h: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
}
