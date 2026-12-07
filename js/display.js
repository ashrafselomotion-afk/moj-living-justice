import { DATA } from './data.js';
import { CircleAnim } from './anim.js';
import { link } from './sync.js';
import { mountDoc, DUR } from './docdemo.js';
const $ = id => document.getElementById(id);
// scale the 576 px stage to the screen (or a fixed size: ?size=576), optional offset for LED mapping: ?x=0&y=0
const qs = new URLSearchParams(location.search), stage = $('stage');
function fit() {
  const s = qs.get('size') ? +qs.get('size') / 576 : Math.min(innerWidth, innerHeight) / 576;
  stage.style.transform = `scale(${s})`;
  if (qs.get('x') != null) { document.body.style.justifyContent = 'flex-start'; document.body.style.alignItems = 'flex-start'; stage.style.transformOrigin = '0 0'; stage.style.margin = `${qs.get('y') || 0}px 0 0 ${qs.get('x')}px`; }
}
addEventListener('resize', fit); fit();
await document.fonts.ready;
const anim = new CircleAnim($('circ'));
const setDoc = mountDoc($('doc'));
let st = { screen: 'attract', lang: 'ar', b: -1, done: [] }, docRaf = null, lastMsg = 0;
anim.set(st);
function lower(s) {
  const B = s.b >= 0 ? DATA.blocks[s.b] : null;
  if (!B) return '';
  const ar = s.lang !== 'en';
  if (s.allon) return `<div class="bk"></div><div class="t">${B.ar}</div><div class="e" dir="ltr">${B.en}</div><div class="u" dir="ltr">${ar ? 'منصة واحدة · ' : ''}Show as one platform</div>`;
  if (s.p == null || s.p < 0) return `<div class="bk"></div><div class="t">${B.ar}</div><div class="e" dir="ltr">${B.en}</div><div class="u" dir="ltr">${B.sub_en} · ${B.sub_ar}</div><div class="h">اختر جزءاً لاستكشافه · Choose a part to open it</div>`;
  const P = B.parts[s.p];
  if (s.b !== 1 && (s.c == null || s.c < 0)) return `<div class="bk"></div><div class="s" dir="ltr">${B.ar} · ${B.en} · ${s.p + 1}/${B.parts.length}</div><div class="t">${P.ar}</div><div class="e" dir="ltr">${P.en}</div><div class="u" dir="ltr">${P.items.length} ${B.unit_en} · ${B.unit_ar}</div>`;
  const I = s.b === 1 ? P : P.items[s.c], tot = s.b === 1 ? B.parts.length : P.items.length, idx = (s.b === 1 ? s.p : s.c) + 1;
  const path = s.b === 1 ? `${B.ar} · ${B.en}` : `${P.ar} · ${P.en}`;
  return `<div class="bk"></div><div class="s" dir="ltr">${path} · ${idx}/${tot}</div><div class="t">${I.code ? `<span class="chip" dir="ltr">${I.code}</span>` : ''}${s.b === 1 ? I.full_ar : I.ar}</div><div class="e" dir="ltr">${I.en}</div><div class="l" dir="ltr">${I.line}</div>`;
}
let lastKey = '';
function show(s) {
  lastMsg = Date.now();
  const key = JSON.stringify(s); if (key === lastKey) return; lastKey = key;
  st = s;
  $('attract').classList.toggle('hidden', s.screen !== 'attract');
  const L = $('lower'); L.style.opacity = 0;
  setTimeout(() => { L.innerHTML = s.screen === 'block' ? lower(s) : ''; L.style.opacity = s.doc ? 0 : 1; }, 300);
  anim.set({ ...s, b: s.screen === 'block' ? s.b : -1, fin: s.screen === 'finale' });
  cancelAnimationFrame(docRaf);
  $('doc').classList.toggle('hidden', !s.doc);
  if (s.doc) {
    const start = performance.now() - (Date.now() - s.doc) ;
    const tick = () => { const t = (performance.now() - start) / 1000; setDoc(Math.min(t, DUR)); if (t < DUR + 0.5) docRaf = requestAnimationFrame(tick); };
    tick();
  }
}
const send = link(m => { if (m.type === 'state') show(m.st); });
send({ type: 'hello' });
// running alone (no controller yet): stay on the attract loop
setInterval(() => { if (Date.now() - lastMsg > 60000 && st.screen !== 'attract') show({ screen: 'attract', lang: 'ar', b: -1, done: [] }); }, 5000);
