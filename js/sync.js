// Links the touch controller and the round display.
// Same computer (one PC, two screens): BroadcastChannel. Two computers: start server/relay.mjs and open both pages with ?relay=ws://HOST:8787
const CH = 'moj-living-justice';
export function link(onMsg) {
  const relay = new URLSearchParams(location.search).get('relay');
  let ws = null, bc = null;
  if (relay) {
    const open = () => { ws = new WebSocket(relay); ws.onmessage = e => onMsg(JSON.parse(e.data)); ws.onclose = () => setTimeout(open, 1500); };
    open();
  } else if ('BroadcastChannel' in window) { bc = new BroadcastChannel(CH); bc.onmessage = e => onMsg(e.data); }
  window.addEventListener('storage', e => { if (e.key === CH && e.newValue) onMsg(JSON.parse(e.newValue)); });
  return msg => {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
    if (bc) bc.postMessage(msg);
    try { localStorage.setItem(CH, JSON.stringify({ ...msg, _t: Date.now() })); } catch (e) {}
  };
}
