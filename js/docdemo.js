// The original site's six-step document check, rebuilt for the round screen. play(start) → driven by time so both screens stay in step.
import { DATA } from './data.js';
import { sec, arctext } from './circle.js';
import { icon } from './icons.js';
export const T0 = 1.2, SD = 2.3, DUR = T0 + 6 * SD + 2.2;
const VALS = ['محمد عبدالله (عينة)', '784-••••-•••••••-•', 'الإمارات العربية المتحدة', '07 / 12 / 2026', 'وكالة عامة · General power of attorney'];
const LABS = ['مقدم الطلب · Applicant', 'رقم الهوية · ID number', 'الجنسية · Nationality', 'التاريخ · Date', 'نوع المعاملة · Transaction'];
const SIG = 'M10,34 C18,8 26,8 28,26 C30,40 36,14 44,12 C52,10 50,36 58,30 C66,24 64,10 74,14 C84,18 80,34 92,28 C100,24 104,18 112,22';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const typed = (s, u) => s.slice(0, Math.floor(cl(u) * s.length));
function qr() { let r = ''; for (let x = 0; x < 7; x++) for (let y = 0; y < 7; y++) if ((x * 3 + y * 5 + x * y) % 4 < 2 || (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4)) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; return r; }
export function mountDoc(host) {
  const S = DATA.doc; let ring = '';
  const a0 = 208, a1 = 332, d = (a1 - a0) / 6;
  S.forEach((st, i) => {
    const e = a1 - i * d + 0.8, s = a1 - (i + 1) * d - 0.8, am = (s + e) / 2;   // step 1 on the right
    ring += `<path data-seg="${i}" d="${sec(250, 274, s, e)}" fill="rgba(52,40,150,0.55)" stroke="rgba(160,140,255,0.6)"/>`;
    ring += `<g data-lab="${i}">${arctext(236, am, d - 2, st.ar, 11.5, '#C9D3F2')}</g>`;
    const r = 262, x = 288 + r * Math.cos(am * Math.PI / 180), y = 288 - r * Math.sin(am * Math.PI / 180);
    ring += `<g data-chk="${i}" opacity="0" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path d="M-5,0 l3.5,3.5 l6.5,-7" fill="none" stroke="#04121E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  });
  host.innerHTML = `
<div class="dm-dim"></div>
<svg class="dm-ring" viewBox="0 0 576 576">${ring}</svg>
<div class="dm-head"><b>ذكاء المستندات · Document intelligence</b><span dir="ltr">AI document intelligence for notary services</span></div>
<div class="dm-stage">
 <div class="dm-paper" dir="rtl">
  <div class="dm-t1">طلب توثيق</div><div class="dm-t2" dir="ltr">Notarisation request · SAMPLE</div>
  <svg class="dm-qr" viewBox="0 0 7 7"><g fill="#F7F8FF">${qr()}</g></svg>
  <div class="dm-fields">${LABS.map((l, i) => `<div><div class="dm-fl">${l}</div><div class="dm-fv" ${i === 1 || i === 3 ? 'dir="ltr"' : ''}></div></div>`).join('')}</div>
  <div class="dm-sigbox"><svg width="118" height="40" viewBox="0 0 120 40"><path class="dm-sig" d="${SIG}" fill="none" stroke="#3A2BB8" stroke-width="2.2" stroke-linecap="round"/></svg></div>
  <div class="dm-sigline"></div><div class="dm-siglab">التوقيع · Signature</div>
  <div class="dm-beam"></div>
  <div class="dm-stamp"><div>جاهز للمختص</div><div dir="ltr">READY FOR THE OFFICER</div></div>
 </div>
 <div class="dm-card"><div class="dm-ct">بطاقة الهوية · ID card</div><div class="dm-ph"><i></i><b></b></div><div class="dm-cl"><i></i><i></i><i></i><i></i></div><div class="dm-cs">SAMPLE · عينة</div><div class="dm-cbeam"></div></div>
 <div class="dm-chips" dir="ltr"><span>PDF ✓</span><span>2 pages ✓</span><span>1.2 MB ✓</span></div>
 <div class="dm-src"><div class="dm-srci">${icon('shieldlock', 18)}</div><b>المصادر المعتمدة</b><span dir="ltr">approved sources</span></div>
 <svg class="dm-link" viewBox="0 0 576 576"><path d="M156,167 C180,150 192,118 196,108" fill="none" stroke="#6EF0FF" stroke-width="1.6" stroke-dasharray="4 4"/></svg>
 <div class="dm-shield">${icon('shieldlock', 40, '#6EF0FF', 1.8)}</div>
 <div class="dm-officer"><div class="dm-oi">${icon('person', 26, '#04121E', 2)}</div><b>قرار المختص</b><span dir="ltr">The officer decides</span></div>
</div>
<div class="dm-status"><div class="dm-sa"></div><div class="dm-se" dir="ltr"></div></div>`;
  const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
  const sig = $('.dm-sig'), L = sig.getTotalLength(); sig.style.strokeDasharray = L;
  return function setT(t) {
    const a = eio(t / 1.2);
    $('.dm-paper').style.transform = `translateY(${(1 - a) * 60}px) rotateX(${(1 - a) * 28}deg) rotateZ(${(1 - a) * -6}deg) scale(${0.86 + 0.14 * a})`;
    $('.dm-paper').style.opacity = a; $('.dm-dim').style.opacity = 0.6 + 0.4 * a;
    const k = Math.floor((t - T0) / SD), u = (t - T0) / SD - k;
    for (let i = 0; i < 6; i++) {
      const done = (t - T0) >= (i + 1) * SD - 0.25, cur = k === i, seg = host.querySelector(`[data-seg="${i}"]`);
      seg.setAttribute('fill', done ? '#6EF0FF' : cur ? `rgba(110,240,255,${0.25 + 0.2 * Math.sin(t * 6)})` : 'rgba(52,40,150,0.55)');
      seg.setAttribute('stroke', done || cur ? '#6EF0FF' : 'rgba(160,140,255,0.6)');
      host.querySelector(`[data-lab="${i}"] text`).setAttribute('fill', done || cur ? '#fff' : '#8E97C0');
      host.querySelector(`[data-chk="${i}"]`).setAttribute('opacity', done ? 1 : 0);
    }
    const S = DATA.doc;
    if (k >= 0 && k < 6) { $('.dm-sa').textContent = typed(S[k].sa, u * 2.2); $('.dm-se').textContent = typed(S[k].se, u * 2.2 - 0.35); }
    else if (k >= 6) { $('.dm-sa').textContent = S[5].sa; $('.dm-se').textContent = S[5].se; }
    else { $('.dm-sa').textContent = ''; $('.dm-se').textContent = ''; }
    let bo = 0, by = 0;
    if (k === 0) { bo = Math.sin(Math.PI * cl(u * 1.1)); by = eio(u) * 290 - 20; }
    if (k === 1) { bo = Math.sin(Math.PI * cl(u * 1.4)) * 0.8; by = 10 + Math.sin(u * 9) * 14; }
    if (k === 3) { bo = Math.sin(Math.PI * cl(u)); by = 60 + eio(u) * 150; }
    if (k === 4) { bo = Math.sin(Math.PI * cl(u)); by = 290 - eio(u) * 300; }
    $('.dm-beam').style.opacity = bo; $('.dm-beam').style.top = by + 'px';
    $$('.dm-chips span').forEach((c, i) => { const v = k === 0 ? eo((u - 0.3 - i * 0.15) * 4) : 0; const o = k === 1 ? Math.max(0, 1 - u * 3) : v; c.style.opacity = o; c.style.transform = `translateX(${(1 - (k >= 1 ? 1 : v)) * 14}px)`; });
    $('.dm-qr').style.boxShadow = k === 1 ? `0 0 0 ${2 + 2 * Math.sin(t * 8)}px #6EF0FF, 0 0 18px #6EF0FF` : (k > 1 ? '0 0 0 2px #23C9A8' : 'none');
    const so = k === 1 ? eo((u - 0.2) * 3) : (k === 2 ? Math.max(0, 1 - u * 3) : 0); $('.dm-src').style.opacity = so; $('.dm-link').style.opacity = so;
    const sd = k === 2 ? eio(u * 1.25) : (k > 2 ? 1 : 0); sig.style.strokeDashoffset = L * (1 - sd);
    $('.dm-sigbox').style.boxShadow = (k === 2 && u > 0.8) || k > 2 ? '0 0 0 1.5px #23C9A8' : 'none';
    const ca = k === 3 ? eo(u * 3) : (k === 4 ? Math.max(0, 1 - u * 3) : 0);
    $('.dm-card').style.opacity = ca; $('.dm-card').style.transform = `translateX(${(1 - ca) * 40}px) rotate(${-6 + 6 * ca}deg)`;
    $('.dm-cbeam').style.opacity = k === 3 ? 1 : 0; $('.dm-cbeam').style.left = (k === 3 ? eio(u) * 150 - 10 : 0) + 'px';
    $$('.dm-fv').forEach((fv, i) => {
      const fu = k === 3 ? (u * 1.6 - 0.25 - i * 0.13) * 2.5 : (k > 3 ? 1 : 0);
      fv.textContent = typed(VALS[i], fu);
      const ok = (k === 4 && u > 0.15 + i * 0.12) || k > 4;
      fv.style.borderColor = ok ? '#23C9A8' : (fu > 0 && fu < 1 ? '#7B5CFF' : 'transparent'); fv.style.background = ok ? '#D6F6EE' : '#E7E3FB';
    });
    $('.dm-shield').style.opacity = k === 4 ? Math.sin(Math.PI * cl(u)) : 0; $('.dm-shield').style.transform = `scale(${0.8 + 0.4 * cl(u)})`;
    const st = k === 5 ? eo((u - 0.15) * 2.2) : (k > 5 ? 1 : 0);
    $('.dm-stamp').style.opacity = st; $('.dm-stamp').style.transform = `rotate(-14deg) scale(${1.6 - 0.6 * st})`;
    const of = k === 5 ? eo(u * 2.5) : (k > 5 ? 1 : 0); $('.dm-officer').style.opacity = of; $('.dm-officer').style.transform = `translateX(${(1 - of) * -16}px)`;
    return k;
  };
}
