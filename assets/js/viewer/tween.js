// Tiny tween runner. No library. Every tween eases to rest (P7).
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function cubicBezier(x1, y1, x2, y2) {
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x; if (Math.abs(e) < 1e-6) break;
      const d = dx(t); if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    t = Math.min(1, Math.max(0, t));
    return sy(t);
  };
}
export const easeBlade = cubicBezier(0.2, 0, 0, 1);

export class Tweens {
  constructor() { this.map = new Map(); }
  // key: one tween per key; a new tween on the same key replaces the old one (starting from current state)
  add(key, { duration, ease = easeInOutCubic, delay = 0, update, done }) {
    this.map.delete(key);
    if (!(duration > 0) && !(delay > 0)) { update(1, 1); done && done(); return; }
    this.map.set(key, { start: null, duration: Math.max(1, duration || 0), ease, delay, update, done });
  }
  cancel(key) { this.map.delete(key); }
  has(key) { return this.map.has(key); }
  get active() { return this.map.size > 0; }
  step(now) {
    for (const [key, tw] of this.map) {
      if (tw.start === null) tw.start = now;
      const el = now - tw.start - tw.delay;
      if (el < 0) continue;
      const raw = Math.min(1, el / tw.duration);
      tw.update(tw.ease(raw), raw);
      if (raw >= 1) { this.map.delete(key); tw.done && tw.done(); }
    }
    return this.map.size > 0;
  }
}
