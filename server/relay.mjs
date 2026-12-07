// Optional: link the two screens when they run on two different computers.
//   npm install    (installs "ws")
//   npm run relay  → ws://<this-computer-ip>:8787
// Then open  controller.html?relay=ws://IP:8787  and  display.html?relay=ws://IP:8787
import { WebSocketServer } from 'ws';
const port = +process.env.PORT || 8787, wss = new WebSocketServer({ port });
let last = null;
wss.on('connection', ws => {
  if (last) ws.send(last);
  ws.on('message', m => { const s = m.toString(); if (JSON.parse(s).type === 'state') last = s; wss.clients.forEach(c => c !== ws && c.readyState === 1 && c.send(s)); });
});
console.log(`Relay running on ws://0.0.0.0:${port}`);
