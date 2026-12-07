import { Stage } from './stage.js';
import { link } from './sync.js';
// scale the 576 px stage to the screen (or a fixed size: ?size=576), optional pixel offset for LED mapping: ?x=0&y=0
const qs = new URLSearchParams(location.search), el = document.getElementById('stage');
function fit() {
  const s = qs.get('size') ? +qs.get('size') / 576 : Math.min(innerWidth, innerHeight) / 576;
  el.style.transform = `scale(${s})`;
  if (qs.get('x') != null) { document.body.style.justifyContent = 'flex-start'; document.body.style.alignItems = 'flex-start'; el.style.transformOrigin = '0 0'; el.style.margin = `${qs.get('y') || 0}px 0 0 ${qs.get('x')}px`; }
}
addEventListener('resize', fit); fit();
await document.fonts.ready;
const stage = new Stage(el);
let last = Date.now();
const send = link(m => { if (m.type === 'state') { last = Date.now(); stage.show(m.st); } });
send({ type: 'hello' });
// no controller for a minute → back to the attract loop
setInterval(() => { if (Date.now() - last > 60000) stage.show({ screen: 'attract', lang: 'ar', b: -1, done: [] }); }, 5000);
