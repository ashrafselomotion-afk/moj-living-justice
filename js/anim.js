// Tweens the circle between states: close → switch → open, with an ease-in-out on every number.
import { render, target, NUM } from './circle.js';
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const norm = o => ((o % 360) + 540) % 360 - 180;
export class CircleAnim {
  constructor(el, dur = 900) { this.el = el; this.dur = dur; this.cur = null; this.queue = []; this.raf = null; }
  set(st) {
    const T = target(st); T.off = norm(T.off);
    const key = JSON.stringify(T); if (key === this.last) return; this.last = key;
    if (!this.cur) { this.cur = { ...T }; this.draw(); return; }
    const c = this.cur, phases = [];
    const closeBlock = c.b >= 0 && T.b !== c.b;
    const changeSel = c.b >= 0 && T.b === c.b && c.sel >= 0 && T.sel !== c.sel;
    if (closeBlock) {
      if (c.sel >= 0) phases.push({ to: { w: 0, cp: 0 }, d: 0.5 });
      phases.push({ to: { g: 0, w: 0, cp: 0, off: 0, bgS: 1, bgOp: 1 }, d: 0.9 });
      phases.push({ set: { b: T.b, sel: -1, c: -1, allon: false }, to: T.b < 0 ? { ...pick(T), w: 0 } : { off: T.off, bgS: T.bgS, bgOp: T.bgOp, g: 1, w: 0, cp: 0 }, d: T.b < 0 ? 0.4 : 1 });
      if (T.b >= 0 && T.sel >= 0) phases.push({ set: { sel: T.sel, c: T.c }, to: { w: 1, cp: T.cp }, d: 0.8 });
      if (T.b >= 0) phases.push({ set: { allon: T.allon, c: T.c, hl2: T.hl2 }, to: { cp: T.cp }, d: 0.3 });
    } else if (c.b < 0 && T.b >= 0) {
      phases.push({ set: { b: T.b, sel: -1, c: -1, allon: false }, to: { off: T.off, bgS: T.bgS, bgOp: T.bgOp, g: 1 }, d: 1 });
      if (T.sel >= 0) phases.push({ set: { sel: T.sel, c: T.c }, to: { w: 1, cp: T.cp }, d: 0.8 });
      phases.push({ set: { allon: T.allon, c: T.c }, to: { cp: T.cp }, d: 0.2 });
    } else if (changeSel) {
      phases.push({ to: { w: 0, cp: 0 }, d: 0.45 });
      phases.push({ set: { sel: T.sel, c: T.c, allon: T.allon }, to: { w: T.w, cp: T.cp }, d: 0.75 });
    } else if (c.b >= 0 && c.sel < 0 && T.sel >= 0) {
      phases.push({ set: { sel: T.sel, c: T.c, allon: false }, to: { w: 1, cp: T.cp }, d: 0.8 });
    } else if (c.b >= 0 && c.sel >= 0 && T.sel < 0) {
      phases.push({ to: { w: 0, cp: 0 }, d: 0.6 });
      phases.push({ set: { sel: -1, c: -1, allon: T.allon }, to: {}, d: 0.05 });
    } else {
      // same level: component pop, lights, language, finale
      const cc = T.c !== c.c;
      if (cc && c.c >= 0) phases.push({ to: { cp: 0 }, d: 0.25 });
      phases.push({ set: { c: T.c, allon: T.allon, hl: T.hl, hl2: T.hl2 }, to: pick(T), d: T.fin !== c.fin ? 1.4 : 0.6 });
    }
    phases.push({ set: { b: T.b, sel: T.sel, c: T.c, allon: T.allon, hl: T.hl, hl2: T.hl2 }, to: pick(T), d: 0.25 });
    // values that are not tweened follow at once
    this.cur.lang = T.lang; this.cur.done = T.done;
    this.queue = phases; this.next();
  }
  next() {
    cancelAnimationFrame(this.raf);
    const ph = this.queue.shift(); if (!ph) { this.draw(); return; }
    Object.assign(this.cur, ph.set || {});
    const from = {}; for (const k of NUM) from[k] = this.cur[k];
    const t0 = performance.now(), D = this.dur * ph.d;
    const step = now => {
      const u = Math.min(1, (now - t0) / D), e = ease(u);
      for (const k of NUM) if (k in ph.to) this.cur[k] = from[k] + (ph.to[k] - from[k]) * e;
      this.draw();
      if (u < 1) this.raf = requestAnimationFrame(step); else this.next();
    };
    this.raf = requestAnimationFrame(step);
  }
  draw() { this.el.innerHTML = render(this.cur); }
}
function pick(T) { const o = {}; for (const k of NUM) o[k] = T[k]; return o; }
