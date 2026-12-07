// The circle renderer shared by the round display and the touch controller.
// Every visual value is a number so states can be tweened smoothly frame by frame.
import { DATA } from './data.js';
import { IC } from './icons.js';

export const AQ = '#6EF0FF';
const FILL_OFF = 'rgba(52,40,150,0.42)', ST_OFF = 'rgba(160,140,255,0.55)';
const NCH = DATA.blocks.map(b => b.parts.length);          // 5 · 13 · 4
const BA = DATA.blocks.map(b => b.angle);                  // 90 · 330 · 210
const lerp = (a, b, t) => a + (b - a) * t;
const rad = a => a * Math.PI / 180;
const P = (r, a, cx = 288, cy = 288) => [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))];
const f1 = n => n.toFixed(1);
export function sec(r0, r1, a0, a1, cx = 288, cy = 288) {
  const [x0, y0] = P(r1, a0, cx, cy), [x1, y1] = P(r1, a1, cx, cy), [x2, y2] = P(r0, a1, cx, cy), [x3, y3] = P(r0, a0, cx, cy);
  const lg = (a1 - a0) > 180 ? 1 : 0;
  return `M${f1(x0)},${f1(y0)} A${r1},${r1} 0 ${lg},0 ${f1(x1)},${f1(y1)} L${f1(x2)},${f1(y2)} A${r0},${r0} 0 ${lg},1 ${f1(x3)},${f1(y3)} Z`;
}
// ---- text measuring (cached) so radial labels always fit their slice
const cv = document.createElement('canvas').getContext('2d');
const mcache = new Map();
export function tw(t, size, bold = true) {
  const k = t + '|' + (bold ? 7 : 5);
  if (!mcache.has(k)) { cv.font = `${bold ? 700 : 500} 100px Thm`; mcache.set(k, cv.measureText(t).width); }
  return mcache.get(k) * size / 100;
}
export const isAr = t => /[؀-ۿ]/.test(t);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function radial(x, y, a, l1, l2, L, Wd, c1, c2, op = 1) {
  const r = -a;   // every slice label reads the same way, whatever its angle
  let s1 = Math.min(22, Wd * 0.52), s2 = Math.min(14, Wd * 0.34);
  while (s1 > 9 && tw(l1, s1) > L) s1 -= 0.5;
  while (s2 > 7.5 && tw(l2, s2, false) > L) s2 -= 0.5;
  const g = Math.max(3, Wd * 0.04);
  const d1 = isAr(l1) ? 'direction="rtl"' : '', d2 = isAr(l2) ? 'direction="rtl"' : '';
  return `<g opacity="${f1(op)}" transform="translate(${f1(x)},${f1(y)}) rotate(${f1(r)})"><text ${d1} text-anchor="middle" font-family="Thm" font-weight="700" font-size="${f1(s1)}" fill="${c1}" y="${f1(-g / 2)}">${esc(l1)}</text><text ${d2} text-anchor="middle" font-family="Thm" font-weight="500" font-size="${f1(s2)}" fill="${c2}" y="${f1(s2 + g / 2)}">${esc(l2)}</text></g>`;
}
let uid = 0;
export function arctext(r, ac, span, txt, size, col, w = 700, op = 1) {
  const id = 'a' + (uid++);
  let d;
  const m = ((ac % 360) + 360) % 360;
  if (m <= 180) { const [x0, y0] = P(r, ac + span / 2), [x1, y1] = P(r, ac - span / 2); d = `M${f1(x0)},${f1(y0)} A${r},${r} 0 0,1 ${f1(x1)},${f1(y1)}`; }
  else { const [x0, y0] = P(r, ac - span / 2), [x1, y1] = P(r, ac + span / 2); d = `M${f1(x0)},${f1(y0)} A${r},${r} 0 0,0 ${f1(x1)},${f1(y1)}`; }
  return `<path id="${id}" d="${d}" fill="none"/><text opacity="${f1(op)}" font-family="Thm" font-size="${size}" font-weight="${w}" fill="${col}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(txt)}</textPath></text>`;
}
function iconG(k, x, y, size, col, op = 1) {
  const s = size / 24;
  return `<g opacity="${f1(op)}" transform="translate(${f1(x - size / 2)},${f1(y - size / 2)}) scale(${s.toFixed(3)})" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</g>`;
}
const DEFS = `<defs><radialGradient id="gOn" cx="50%" cy="100%" r="100%"><stop offset="0%" stop-color="#B8FBFF"/><stop offset="100%" stop-color="#45D2EE"/></radialGradient><linearGradient id="gNew" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#2D7FD8" stop-opacity="0.88"/><stop offset="100%" stop-color="#7B5CFF" stop-opacity="0.88"/></linearGradient><filter id="glw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><radialGradient id="vg" cx="50%" cy="50%" r="50%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.85"/></radialGradient></defs>`;
// angles of n slices across [a0,a1]; selected slice widened by w (0..1) to wsel degrees. Item 0 sits on the right.
function layout(n, a0, a1, sel, w, wsel) {
  const eq = (a1 - a0) / n, out = []; let a = a0;
  const rest = (a1 - a0 - wsel) / Math.max(n - 1, 1);
  for (let i = 0; i < n; i++) { const wi = sel < 0 ? eq : lerp(eq, i === sel ? wsel : rest, w); out.push([a, a + wi]); a += wi; }
  return out;
}
export function partLabel(b, i) { const p = DATA.blocks[b].parts[i]; return b === 1 ? [p.ar, p.code] : [p.ar, p.en]; }
export function compsOf(b, p) { return b === 1 || p < 0 ? [] : DATA.blocks[b].parts[p].items; }

/** params: {off, bgS, bgOp, b, g, sel, w, c, cp, done:[3 numbers 0..1], fin, lang, allon, hl} */
export function render(q) {
  uid = 0;
  const lang = q.lang || 'ar', b = q.b ?? -1, g = q.g || 0, off = q.off || 0;
  let s = `<svg viewBox="0 0 576 576" width="100%" height="100%" aria-hidden="true">${DEFS}`;
  s += `<circle cx="288" cy="288" r="288" fill="url(#vg)"/><circle cx="288" cy="288" r="282" fill="none" stroke="${q.fin > 0.5 ? AQ : 'rgba(110,240,255,0.35)'}" stroke-width="${1.5 + 1.5 * (q.fin || 0)}"/>`;
  // ---------- background group: outcome band + blocks that are not open
  const sc = q.bgS ?? 1, op = q.bgOp ?? 1, txtOp = Math.max(0, 1 - g * 2.2);
  s += `<g opacity="${f1(op)}" transform="translate(${f1(288 * (1 - sc))},${f1(288 * (1 - sc))}) scale(${sc.toFixed(3)})">`;
  DATA.outcomes.forEach((o, i) => {
    const a = o.angle + off, fin = q.fin || 0;
    s += `<path d="${sec(196, 268, a - 58.5, a + 58.5)}" fill="rgba(${lerp(40, 110, fin)|0},${lerp(36, 240, fin)|0},${lerp(110, 255, fin)|0},${lerp(0.40, 0.22, fin).toFixed(2)})" stroke="${fin > 0.5 ? AQ : ST_OFF}" stroke-width="${1 + 0.6 * fin}"/>`;
    if (txtOp > 0) {
      const [t1, t2] = lang === 'ar' ? [o.ar, o.en] : [o.en, o.ar];
      const m = ((a % 360) + 360) % 360, up = m <= 180;
      s += arctext(up ? 240 : 226, a, 104, t1, 16, fin > 0.5 ? AQ : '#E8F2FF', 700, txtOp);
      s += arctext(up ? 219 : 248, a, 104, t2, 11, 'rgba(190,230,255,0.8)', 500, txtOp);
    }
  });
  for (let i = 0; i < 3; i++) {
    if (i === b) continue;
    s += blockHome(i, BA[i] + off, q.done?.[i] || 0, q.fin || 0, txtOp, lang, q.hl === i);
  }
  s += `</g>`;
  // ---------- the open block: grows from its place, turns to the top, pops forward
  if (b >= 0) {
    const ac = BA[b] + off, half = lerp(58.5, 60, g), r0 = lerp(80, 66, g), R1 = lerp(188, 262, g);
    const a0 = ac - half, a1 = ac + half, n = NCH[b];
    const sel = q.sel ?? -1, w = sel >= 0 ? (q.w || 0) : 0;
    const wsel = b === 1 ? (a1 - a0) / n : 104;
    const L = layout(n, a0, a1, b === 1 ? -1 : sel, w, wsel);
    const done = q.done?.[b] || 0;
    s += `<path d="${sec(r0 - 8, R1 + 10, a0 - 2, a1 + 2)}" fill="rgba(110,240,255,${f1(0.16 * g)})" filter="url(#glw)"/>`;
    s += `<path d="${sec(r0 - 3, R1 + 4, a0 - 0.6, a1 + 0.6)}" fill="none" stroke="${AQ}" stroke-opacity="${f1(0.4 + 0.6 * g)}" stroke-width="1.6"/>`;
    L.forEach(([sa, ea], i) => {
      const gap = Math.min(0.7, (ea - sa) * 0.08), s2 = sa + gap, e2 = ea - gap, am = (s2 + e2) / 2;
      const isSel = i === sel, dim = sel >= 0 && !isSel;
      if (isSel && b !== 1 && w > 0.02) {
        const CM = compsOf(b, sel), m = CM.length, ro = R1 + 12 * w;
        s += `<path d="${sec(r0, ro, s2, e2)}" fill="rgba(110,240,255,0.10)" stroke="${AQ}" stroke-width="2.2"/>`;
        const B = layout(m, s2, e2, -1, 0, 0);
        B.forEach(([t0, t1], j) => {
          const gg = Math.min(0.5, (t1 - t0) * 0.07), u0 = t0 + gg, u1 = t1 - gg, on = j === q.c;
          const pop = on ? (q.cp || 0) : 0, rr = ro - 2 + 12 * pop;
          s += `<path opacity="${f1(w)}" d="${sec(r0 + 30, rr, u0, u1)}" fill="${on && pop > 0.3 ? 'url(#gOn)' : 'url(#gNew)'}" stroke="${on ? AQ : 'rgba(170,220,255,0.6)'}" stroke-width="${on ? 1.6 : 0.8}"/>`;
          const rm = (r0 + 34 + rr - 20) / 2, [x, y] = P(rm, (u0 + u1) / 2), Ll = rr - 20 - (r0 + 34);
          const Wd = 2 * (r0 + 34 + 0.45 * Ll) * Math.sin(rad((u1 - u0) / 2));
          const lit = on && pop > 0.3;
          s += radial(x, y, (u0 + u1) / 2, CM[j].ar, CM[j].en, Ll, Wd, lit ? '#04121E' : '#fff', lit ? '#0A2A3A' : 'rgba(215,240,255,0.88)', w);
          const [nx, ny] = P(rr - 11, (u0 + u1) / 2);
          s += `<text opacity="${f1(w)}" x="${f1(nx)}" y="${f1(ny + 3.5)}" text-anchor="middle" font-family="Thm" font-weight="700" font-size="9.5" fill="${lit ? '#04121E' : '#CFFBFF'}">${j + 1}</text>`;
        });
        return;
      }
      const on = (isSel && b === 1) || q.allon || (sel < 0 && i === q.hl2);
      const pop = isSel && b === 1 ? (q.cp ?? 1) : 0, rr = R1 + 12 * pop;
      const homeFill = done > 0.5 ? 'url(#gOn)' : FILL_OFF;
      const fill = on ? 'url(#gOn)' : (g > 0.5 ? 'url(#gNew)' : homeFill);
      s += `<path d="${sec(r0, rr, s2, e2)}" fill="${fill}" stroke="${on ? AQ : (g > 0.5 ? 'rgba(170,220,255,0.6)' : ST_OFF)}" stroke-width="${on ? 1.6 : 0.8}" opacity="${f1(dim ? lerp(1, 0.38, w) : 1)}"/>`;
      const labOp = g * (dim ? (b === 1 ? 1 : 1 - w) : 1);
      if (labOp > 0.02) {
        const [l1, l2] = partLabel(b, i);
        const rm = (r0 + 14 + rr - 24) / 2, [x, y] = P(rm, am), Ll = rr - 24 - (r0 + 14);
        const Wd = 2 * (r0 + 14 + 0.45 * Ll) * Math.sin(rad((e2 - s2) / 2));
        s += radial(x, y, am, l1, l2, Ll, Wd, on ? '#04121E' : '#fff', on ? '#0A2A3A' : 'rgba(215,240,255,0.88)', labOp);
      }
      if (g > 0.3) { const [nx, ny] = P(rr - 12, am); s += `<text opacity="${f1(Math.min(1, g * 1.5) * (dim && b !== 1 ? 0.6 : 1))}" x="${f1(nx)}" y="${f1(ny + 3.5)}" text-anchor="middle" font-family="Thm" font-weight="700" font-size="${(e2 - s2) > 6 ? 10 : 8}" fill="${on ? '#04121E' : AQ}">${i + 1}</text>`; }
    });
    // the block's home label fades out as it grows
    if (txtOp > 0) s += blockLabel(b, ac, done, lang, txtOp);
  }
  // ---------- core
  const cr = lerp(72, 58, g);
  s += `<circle cx="288" cy="288" r="${f1(cr)}" fill="rgba(16,14,60,0.96)" stroke="${AQ}" stroke-width="2"/>`;
  const nd = (q.done || []).filter(x => x > 0.5).length, homeOp = Math.max(0, 1 - g * 2);
  if (homeOp > 0) {
    const [c1, c2] = lang === 'ar' ? ['المنظومة القضائية', 'Judicial ecosystem'] : ['Judicial ecosystem', 'المنظومة القضائية'];
    s += `<g opacity="${f1(homeOp)}"><text x="288" y="268" text-anchor="middle" font-family="Thm" font-weight="700" font-size="14" fill="#fff" ${isAr(c1) ? 'direction="rtl"' : ''}>${c1}</text><text x="288" y="283" text-anchor="middle" font-family="Thm" font-size="10" fill="#BFEFFF" ${isAr(c2) ? 'direction="rtl"' : ''}>${c2}</text><text x="288" y="316" text-anchor="middle" font-family="Thm" font-weight="700" font-size="28" fill="${AQ}">${nd}/3</text></g>`;
  }
  if (b >= 0 && g > 0.3) {
    s += iconG(DATA.blocks[b].icon, 288, 280, 30, AQ, Math.min(1, (g - 0.3) * 2));
    s += `<text opacity="${f1(Math.min(1, (g - 0.3) * 2))}" x="288" y="311" text-anchor="middle" font-family="Thm" font-weight="700" font-size="11" fill="${AQ}">${nd}/3</text>`;
  }
  return s + '</svg>';
}
function blockHome(i, a, done, fin, txtOp, lang, hl) {
  const on = done > 0.5 || fin > 0.5 || hl, n = NCH[i], d = 117 / n;
  let s = '';
  for (let j = 0; j < n; j++) {
    const sa = a - 58.5 + j * d + 0.5, ea = a - 58.5 + (j + 1) * d - 0.5;
    s += `<path d="${sec(80, 188, sa, ea)}" fill="${on ? 'url(#gOn)' : FILL_OFF}" fill-opacity="${on ? 0.55 : 1}" stroke="${on ? AQ : ST_OFF}" stroke-width="0.7"/>`;
  }
  s += `<path d="${sec(80, 188, a - 58.5, a + 58.5)}" fill="none" stroke="${on ? AQ : 'rgba(180,165,255,0.8)'}" stroke-width="${on ? 2 : 1.3}"/>`;
  if (txtOp > 0) s += blockLabel(i, a, on ? 1 : 0, lang, txtOp);
  return s;
}
function blockLabel(i, a, on, lang, op) {
  const B = DATA.blocks[i], [t1, t2] = lang === 'ar' ? [B.ar, B.en] : [B.en, B.ar];
  const m = ((a % 360) + 360) % 360, up = m <= 180;
  // the icon always sits above the name as you read it: outside it on the upper block, inside it on the two lower ones
  const [ix, iy] = P(up ? 166 : 97, a);
  let s = `<g opacity="${f1(op)}">${iconG(B.icon, ix, iy, 22, on ? '#fff' : AQ)}`;
  s += arctext(up ? 132 : 125, a, 110, t1, 15, '#fff', 700);
  s += arctext(up ? 115 : 141, a, 110, t2, 10.5, '#BFEFFF', 500);
  s += arctext(up ? 100 : 157, a, 30, String(NCH[i]), 10, AQ, 700);
  return s + '</g>';
}
// ---------- state → target numbers
export function target(st) {
  const done = [0, 1, 2].map(i => st.done?.includes(i) ? 1 : 0);
  if (st.b == null || st.b < 0) return { off: 0, bgS: 1, bgOp: 1, b: -1, g: 0, sel: -1, w: 0, c: -1, cp: 0, done, fin: st.fin ? 1 : 0, lang: st.lang, hl: st.hl ?? -1 };
  const sel = st.p ?? -1;
  return { off: OPEN_AT - BA[st.b], bgS: 0.84, bgOp: 0.75, b: st.b, g: 1, sel, w: sel >= 0 ? 1 : 0, c: st.c ?? -1, cp: (st.c ?? -1) >= 0 || st.b === 1 ? 1 : 0, done, fin: 0, lang: st.lang, allon: !!st.allon, hl2: -1 };
}
// an open block sits at the upper right, so every radial label reads the same way and stays upright
export const OPEN_AT = 30;
export const NUM = ['off', 'bgS', 'bgOp', 'g', 'w', 'cp', 'fin'];

// ---------- what is under a tap at (x, y) in 576 × 576 units, for the current params q
const inArc = (a, s, e) => (((a - s) % 360) + 360) % 360 <= (e - s);
export function hit(q, x, y) {
  const dx = x - 288, dy = 288 - y, r = Math.hypot(dx, dy), a = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
  const b = q.b ?? -1, g = q.g || 0, off = q.off || 0;
  if (r < (b >= 0 ? 58 : 72)) return { type: 'core' };
  if (b >= 0) {
    const ac = BA[b] + off, half = 60, r0 = 66, R1 = 274;
    if (r >= r0 && r <= R1 + 12 && inArc(a, ac - half, ac + half)) {
      const n = NCH[b], sel = q.sel ?? -1;
      const L = layout(n, ac - half, ac + half, b === 1 ? -1 : sel, sel >= 0 ? 1 : 0, b === 1 ? 120 / n : 104);
      for (let i = 0; i < n; i++) {
        const [s0, e0] = L[i];
        if (!inArc(a, s0, e0)) continue;
        if (i === sel && b !== 1) {
          const m = compsOf(b, sel).length, d = (e0 - s0) / m;
          const j = Math.min(m - 1, Math.floor((((a - s0) % 360) + 360) % 360 / d));
          return { type: 'comp', i: j };
        }
        return { type: 'part', i };
      }
    }
    // a faded block behind → open that block
    const sc = q.bgS ?? 1, rr = r / sc;
    for (let i = 0; i < 3; i++) if (i !== b && rr >= 80 && rr <= 188 && inArc(a, BA[i] + off - 58.5, BA[i] + off + 58.5)) return { type: 'block', i };
    return null;
  }
  if (r >= 80 && r <= 190) for (let i = 0; i < 3; i++) if (inArc(a, BA[i] - 58.5, BA[i] + 58.5)) return { type: 'block', i };
  return null;
}
