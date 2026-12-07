import { DATA } from './data.js';
import { Stage } from './stage.js';
import { hit } from './circle.js';
import { link } from './sync.js';
import { icon } from './icons.js';
import { DUR } from './docdemo.js';
const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
const IDLE = (+qs.get('idle') || 45) * 1000;
// ---------- fit the 1280 × 800 layout to the screen
const app = $('#app');
function fit() { const s = Math.min(innerWidth / 1280, innerHeight / 800); app.style.transform = `scale(${s})`; app.style.left = (innerWidth - 1280 * s) / 2 + 'px'; app.style.top = (innerHeight - 800 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();
await document.fonts.ready;
const mini = new Stage($('#mini'));
let st = { screen: 'home', lang: 'ar', b: -1, p: -1, c: -1, done: [], allon: false, doc: 0 };
const send = link(m => { if (m.type === 'hello') push(); });
function push() { send({ type: 'state', st }); }
setInterval(push, 15000);                                   // heartbeat for the display
const A = (ar, en) => st.lang === 'en' ? [en, ar] : [ar, en];
const two = (ar, en, cls = '') => { const [p, s] = A(ar, en); return `<span class="p ${cls}">${p}</span><span class="s" dir="auto">${s}</span>`; };
// ---------- state changes
function go(patch) {
  st = { ...st, ...patch };
  if (st.screen !== 'block') { st.b = -1; st.p = -1; st.c = -1; st.allon = false; }
  push(); draw();
}
const ACT = {
  home: () => go({ screen: 'home', doc: 0 }),
  back: () => back(),
  block: b => go({ screen: 'block', b: +b, p: -1, c: -1, allon: false, doc: 0 }),
  part: p => go({ p: +p, c: -1, allon: false, doc: 0 }),
  comp: c => go({ c: +c, doc: 0 }),
  prev: () => step(-1), next: () => step(1),
  platform: () => go({ allon: !st.allon, p: -1, c: -1, doc: 0 }),
  connect: () => { const d = [...new Set([...st.done, st.b])]; if (d.length === 3) go({ done: d, screen: 'finale', doc: 0 }); else go({ done: d }); },
  lang: l => go({ lang: l }),
  reset: () => go({ screen: 'home', done: [], doc: 0, lang: 'ar' }),
  demo: () => { go({ screen: 'block', b: 2, p: 2, c: 3, allon: false, doc: Date.now() }); clearTimeout(demoT); demoT = setTimeout(() => { if (st.doc) go({ doc: 0 }); }, (DUR + 1.5) * 1000); },
  tour: () => startTour(),
  again: () => go({ screen: 'home', done: [], doc: 0 }),
};
let demoT = null;
// one level back: component → part → block → home (and out of the demo / one-platform view first)
function back() {
  if (st.doc) return go({ doc: 0 });
  if (st.screen === 'finale' || st.screen === 'attract') return go({ screen: 'home' });
  if (st.screen !== 'block') return;
  if (st.allon) return go({ allon: false });
  if (st.b !== 1 && st.c >= 0) return go({ c: -1 });
  if (st.p >= 0) return go({ p: -1, c: -1 });
  go({ screen: 'home' });
}
// taps on the mirrored round screen work like the buttons
$('.mini').addEventListener('click', e => {
  if (st.doc) return;
  const R = $('.mini').getBoundingClientRect(), x = (e.clientX - R.left) / R.width * 576, y = (e.clientY - R.top) / R.height * 576;
  const h = hit(mini.anim.cur || {}, x, y); if (!h) return;
  const ripple = document.createElement('i'); ripple.className = 'ripple'; ripple.style.left = (e.clientX - R.left) + 'px'; ripple.style.top = (e.clientY - R.top) + 'px'; $('.mini').appendChild(ripple); setTimeout(() => ripple.remove(), 650);
  if (h.type === 'core') return back();
  if (h.type === 'block') return ACT.block(h.i);
  if (h.type === 'part') return st.b !== 1 && st.p === h.i ? go({ c: -1 }) : ACT.part(h.i);
  if (h.type === 'comp') return ACT.comp(h.i);
});
function step(d) {
  const B = DATA.blocks[st.b];
  if (st.b === 1) { const n = B.parts.length; go({ p: (st.p + d + n) % n }); }
  else { const n = B.parts[st.p].items.length; go({ c: ((st.c < 0 ? 0 : st.c) + d + n) % n }); }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t) return;
  ACT[t.dataset.a]?.(t.dataset.v);
});
// ---------- idle → guided tour; any touch hands control back
let lastTouch = Date.now(), touring = false, tourT = null, tourI = 0;
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { lastTouch = Date.now(); if (touring) stopTour(); }, true));
setInterval(() => { if (!touring && Date.now() - lastTouch > IDLE) startTour(); }, 1000);
const TOUR = [
  [{ screen: 'attract' }, 7], [{ screen: 'home' }, 4],
  [{ screen: 'block', b: 0, p: -1, c: -1 }, 5], [{ screen: 'block', b: 0, p: 2, c: -1 }, 5], [{ screen: 'block', b: 0, p: 2, c: 1 }, 5],
  [{ screen: 'block', b: 1, p: -1, c: -1 }, 5], [{ screen: 'block', b: 1, p: 2, c: -1 }, 5],
  [{ screen: 'block', b: 2, p: -1, c: -1 }, 5], [{ screen: 'block', b: 2, p: 0, c: -1 }, 5],
  ['demo', DUR + 1.5],
  [{ screen: 'finale', done: [0, 1, 2] }, 7],
];
function startTour() { touring = true; tourI = 0; st.done = []; runTour(); $('#tourbar').classList.remove('hidden'); }
function runTour() {
  const [s, d] = TOUR[tourI % TOUR.length]; tourI++;
  if (s === 'demo') ACT.demo(); else go({ allon: false, doc: 0, done: s.done || [], ...s });
  tourT = setTimeout(runTour, d * 1000);
}
function stopTour() { touring = false; clearTimeout(tourT); $('#tourbar').classList.add('hidden'); go({ screen: 'home', done: [], doc: 0 }); }
// ---------- views
const ttl = (ar, en) => `<div class="h1">${A(ar, en)[0]}</div><div class="h2" dir="auto">${A(ar, en)[1]}</div>`;
function homeV() {
  let h = ttl('اختر مكوّناً لاستكشافه', 'Choose a building block to explore — it opens on the round screen');
  DATA.blocks.forEach((B, i) => {
    const on = st.done.includes(i);
    h += `<button class="blk${on ? ' on' : ''}" data-a="block" data-v="${i}"><span class="gn">${icon(B.icon, 28)}</span><span class="tx"><span class="bt">${two(B.ar, B.en)}</span><span class="d" dir="ltr">${B.desc}</span></span>${on ? '<span class="ok">✓</span>' : ''}</button>`;
  });
  h += `<div class="tog" dir="ltr">${DATA.together}</div>`;
  h += `<div class="row"><button class="ghost" data-a="tour">▶ ${two('جولة تلقائية', 'Guided tour')}</button><span class="prog">${st.done.length}/3 · ${A('استكشف المكونات الثلاثة واربطها لتضيء النتائج', 'Explore and connect all three to light the outcomes')[0]}</span></div>`;
  return h;
}
function tabs(B) {
  const n = B.parts.length;
  return `<div class="tabs" style="grid-template-columns:repeat(${Math.min(n, 5)},1fr)">` + B.parts.map((P, i) => `<button class="tab${i === st.p ? ' on' : ''}" data-a="part" data-v="${i}"><b>${st.b === 2 ? (i + 1) + ' · ' : ''}${A(P.ar, P.en)[0]}</b><small dir="auto">${A(P.ar, P.en)[1]}</small></button>`).join('') + '</div>';
}
function card(I, idx, tot, lead) {
  return `<div class="card"><div class="cm"><div class="k" dir="ltr">${I.code ? I.code + ' · ' : ''}${idx} / ${tot}</div><div class="ct">${lead || I.ar}</div><div class="ce" dir="ltr">${I.en}</div><div class="cl" dir="ltr">${I.line}</div></div>
  <div class="cb"><button class="grad" data-a="connect">${st.done.includes(st.b) ? '✓ ' : ''}${two('اربط هذا المكوّن', 'Connect')}</button><div class="nav" dir="ltr"><button data-a="prev" aria-label="Previous">‹</button><button data-a="next" aria-label="Next">›</button></div></div></div>`;
}
function blockV() {
  const B = DATA.blocks[st.b];
  let h = ttl(B.ar, `${B.en} · ${B.sub_en}`);
  if (st.b === 1) {
    h += `<div class="para" dir="ltr">${B.para}</div>`;
    h += `<div class="ents">` + B.parts.map((E, i) => `<button class="ent${i === st.p ? ' on' : ''}" data-a="part" data-v="${i}"><span class="ec" dir="ltr">${E.code}</span><b>${E.ar}</b></button>`).join('') + '</div>';
    if (st.p >= 0) { const E = B.parts[st.p]; h += card(E, st.p + 1, B.parts.length, E.full_ar); }
    else h += `<div class="row"><button class="grad" data-a="connect">${two('اربط هذا المكوّن', 'Connect')}</button></div>`;
    return h;
  }
  h += tabs(B);
  if (st.allon) {
    if (st.b === 0) h += `<div class="arch">` + DATA.arch.map(L => `<div class="al"><div class="alh"><b>${L.ar}</b><span dir="ltr">${L.en} · <i>${L.sub}</i></span></div><div class="ali" dir="ltr">${L.items.map(x => `<span>${x}</span>`).join('')}</div></div>`).join('') + '</div>';
    else h += `<div class="e2e" dir="ltr">` + B.e2e.map(([t, its]) => `<div class="ec2"><b>${t}</b>${its.map(x => `<div>${x}</div>`).join('')}</div>`).join('') + '</div>';
    h += `<div class="row"><button class="ghost on" data-a="platform">${two('عرض كمنصة واحدة', 'Show as one platform')}</button><button class="grad" data-a="connect">${two('اربط هذا المكوّن', 'Connect')}</button></div>`;
    return h;
  }
  if (st.p >= 0) {
    const P = B.parts[st.p];
    h += `<div class="sub" dir="ltr">${P.items.length} ${B.unit_en} · ${A(P.ar, P.en)[0]}</div>`;
    const cols = P.items.length > 6 ? 3 : (P.items.length > 4 ? 3 : 2);
    h += `<div class="items" style="grid-template-columns:repeat(${cols},1fr)">` + P.items.map((I, j) => `<button class="it${j === st.c ? ' on' : ''}" data-a="comp" data-v="${j}"><b>${A(I.ar, I.en)[0]}</b><small dir="auto">${A(I.ar, I.en)[1]}</small></button>`).join('') + '</div>';
    if (st.c >= 0) h += card(P.items[st.c], st.c + 1, P.items.length);
  } else h += `<div class="hint">${two('اختر طبقة لفتحها على الشاشة الدائرية', 'Choose a layer to open it on the round screen')}</div>`;
  if (st.b === 2) {
    h += `<div class="uc"><span class="uct">${two('حالات الاستخدام في الجناح', 'Use cases at the stand')}</span>` + B.usecases.map((u, i) => `<button class="ucb${i === 0 ? ' live' : ''}" ${i === 0 ? 'data-a="demo"' : ''} dir="ltr">${i === 0 ? '▶ ' : ''}${u}</button>`).join('') + '</div>';
    h += `<div class="flows" dir="ltr">${B.flows.slice(0, 2).map((f, i) => `<span>${'①②'[i]} ${f}</span>`).join('')}</div>`;
  }
  h += `<div class="row">${st.c < 0 ? `<button class="grad" data-a="connect">${st.done.includes(st.b) ? '✓ ' : ''}${two('اربط هذا المكوّن', 'Connect')}</button>` : ''}<button class="ghost" data-a="platform">${two('عرض كمنصة واحدة', 'Show as one platform')}</button>${st.b === 2 ? `<button class="ghost live" data-a="demo">▶ ${two('عرض حي: فحص المستند', 'Live demo: document check')}</button>` : ''}</div>`;
  return h;
}
function finaleV() {
  let h = ttl('اكتمل ربط المنظومة القضائية', 'The ecosystem is connected · 3/3');
  h += DATA.outcomes.map(o => `<div class="out"><span>✓</span><div>${two(o.ar, o.en)}</div></div>`).join('');
  h += `<button class="grad big" data-a="again">${two('ابدأ من جديد', 'Start again')}</button>`;
  return h;
}
function docV() {
  let h = ttl('ذكاء المستندات · عرض حي', 'Document intelligence · live demo');
  h += `<div class="steps">` + DATA.doc.map((s, i) => `<div class="stp" data-i="${i}"><small dir="ltr">${i + 1}</small><b>${A(s.ar, s.en)[0]}</b><span dir="auto">${A(s.ar, s.en)[1]}</span></div>`).join('') + '</div>';
  h += `<div class="card"><div class="cm"><div class="k" id="dk"></div><div class="ct" id="dsa"></div><div class="ce" dir="ltr" id="dse"></div><div class="cl" dir="ltr">Sample paper and ID card — no real personal data. The model never decides alone.</div></div></div>`;
  h += `<div class="row"><button class="ghost" data-a="demo">↻ ${two('إعادة الفحص', 'Replay scan')}</button><button class="grad" data-a="connect">${two('اربط هذا المكوّن', 'Connect')}</button></div>`;
  return h;
}
let docTick = null;
function draw() {
  const ar = st.lang !== 'en';
  document.documentElement.lang = st.lang; $('#app').dir = ar ? 'rtl' : 'ltr';
  const B = st.b >= 0 ? DATA.blocks[st.b] : null;
  $('#ttl').innerHTML = st.screen === 'finale' ? A('المنظومة القضائية · 3/3', 'Judicial ecosystem · 3/3')[0] : B ? A(B.ar, B.en)[0] : A('منظومة قضائية متكاملة', 'One integrated judicial ecosystem')[0];
  const crumb = [A('المنظومة', 'Ecosystem')[0]]; if (B) crumb.push(A(B.ar, B.en)[0]);
  if (B && st.p >= 0) crumb.push(A(B.parts[st.p].ar, B.parts[st.p].en || B.parts[st.p].code)[0]);
  $('#crumb').textContent = crumb.join(' / ');
  $('#homeb').classList.toggle('hidden', st.screen === 'home');
  $('#backb').classList.toggle('hidden', st.screen === 'home');
  let chip = A('المنظومة القضائية', 'Judicial ecosystem')[0] + ` ${st.done.length}/3`;
  if (B) { chip = A(B.ar, B.en)[0]; if (st.p >= 0) { const P = B.parts[st.p]; chip += ' · ' + A(P.ar, P.en || P.code)[0]; if (st.c >= 0) chip += ' · ' + A(P.items[st.c].ar, P.items[st.c].en)[0]; } }
  if (st.doc) chip = A('ذكاء المستندات · عرض حي', 'Document intelligence · live demo')[0];
  $('#chip').textContent = chip;
  document.querySelectorAll('[data-a="lang"]').forEach(b => b.classList.toggle('on', b.dataset.v === st.lang));
  $('#panel').innerHTML = st.doc ? docV() : st.screen === 'finale' ? finaleV() : B ? blockV() : homeV();
  mini.show(st);
  $('.mini').classList.remove('pulse-on'); void $('.mini').offsetWidth; $('.mini').classList.add('pulse-on');
  clearInterval(docTick);
  if (st.doc) {
    const tick = () => {
      const t = (Date.now() - st.doc) / 1000, k = Math.max(-1, Math.min(5, Math.floor((t - 1.2) / 2.3)));
      document.querySelectorAll('.stp').forEach((e, i) => { e.classList.toggle('done', t >= 1.2 + (i + 1) * 2.3 - 0.25); e.classList.toggle('cur', i === k); });
      const s = DATA.doc[Math.max(0, k)];
      $('#dk') && ($('#dk').textContent = `${A('الخطوة', 'Step')[0]} ${Math.max(1, k + 1)} / 6`); $('#dsa') && ($('#dsa').textContent = s.sa); $('#dse') && ($('#dse').textContent = s.se);
    };
    tick(); docTick = setInterval(tick, 200);
  }
}
draw(); push();
