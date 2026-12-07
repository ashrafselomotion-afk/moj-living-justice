// The complete round-screen view (circle + text under it + document demo + attract).
// Used full-size by display.html and as the live, tappable mirror on the controller.
import { DATA } from './data.js';
import { CircleAnim } from './anim.js';
import { mountDoc, DUR } from './docdemo.js';
export class Stage {
  constructor(root) {
    root.classList.add('stage');
    root.innerHTML = `<img class="bg" src="assets/bg.jpg" alt=""><div class="layer circ"></div><div class="lower"></div><div class="doc hidden"></div>
      <div class="attract"><h1>منظومة قضائية متكاملة</h1><p dir="ltr">One integrated judicial ecosystem</p><div class="pulse"></div><div style="font-size:17px;font-weight:700">ابدأ من الشاشة اللمسية</div><div dir="ltr" style="font-size:13px;color:#BFEFFF">Start on the touch screen</div></div>`;
    this.root = root; this.q = s => root.querySelector(s);
    this.anim = new CircleAnim(this.q('.circ'));
    this.setDoc = mountDoc(this.q('.doc'));
    this.key = ''; this.raf = null; this.st = null;
    this.show({ screen: 'attract', lang: 'ar', b: -1, done: [] });
  }
  show(s) {
    const key = JSON.stringify(s); if (key === this.key) return; this.key = key; this.st = s;
    this.q('.attract').classList.toggle('hidden', s.screen !== 'attract');
    const L = this.q('.lower'); L.style.opacity = 0;
    clearTimeout(this.lt); this.lt = setTimeout(() => { L.innerHTML = s.screen === 'block' ? lowerHTML(s) : ''; L.style.opacity = s.doc ? 0 : 1; }, 300);
    this.anim.set({ ...s, b: s.screen === 'block' ? s.b : -1, fin: s.screen === 'finale' });
    cancelAnimationFrame(this.raf);
    this.q('.doc').classList.toggle('hidden', !s.doc);
    if (s.doc) {
      const tick = () => { const t = (Date.now() - s.doc) / 1000; this.setDoc(Math.max(0, Math.min(t, DUR))); if (t < DUR + 0.5) this.raf = requestAnimationFrame(tick); };
      tick();
    }
  }
}
export function lowerHTML(s) {
  const B = s.b >= 0 ? DATA.blocks[s.b] : null;
  if (!B) return '';
  if (s.allon) return `<div class="bk"></div><div class="t">${B.ar}</div><div class="e" dir="ltr">${B.en}</div><div class="u" dir="ltr">منصة واحدة · Show as one platform</div>`;
  if (s.p == null || s.p < 0) return `<div class="bk"></div><div class="t">${B.ar}</div><div class="e" dir="ltr">${B.en}</div><div class="u" dir="ltr">${B.sub_en} · ${B.sub_ar}</div><div class="h">اختر جزءاً لاستكشافه · Choose a part to open it</div>`;
  const P = B.parts[s.p];
  if (s.b !== 1 && (s.c == null || s.c < 0)) return `<div class="bk"></div><div class="s" dir="ltr">${B.ar} · ${B.en} · ${s.p + 1}/${B.parts.length}</div><div class="t">${P.ar}</div><div class="e" dir="ltr">${P.en}</div><div class="u" dir="ltr">${P.items.length} ${B.unit_en} · ${B.unit_ar}</div>`;
  const I = s.b === 1 ? P : P.items[s.c], tot = s.b === 1 ? B.parts.length : P.items.length, idx = (s.b === 1 ? s.p : s.c) + 1;
  const path = s.b === 1 ? `${B.ar} · ${B.en}` : `${P.ar} · ${P.en}`;
  return `<div class="bk"></div><div class="s" dir="ltr">${path} · ${idx}/${tot}</div><div class="t">${I.code ? `<span class="chip" dir="ltr">${I.code}</span>` : ''}${s.b === 1 ? I.full_ar : I.ar}</div><div class="e" dir="ltr">${I.en}</div><div class="l" dir="ltr">${I.line}</div>`;
}
