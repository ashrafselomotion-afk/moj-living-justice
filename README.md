# Living Justice · Screen 12 — المنظومة القضائية

MOJ · GITEX 2026. Two linked screens for the round centrepiece:

| Page | Screen | What it does |
|---|---|---|
| `controller.html` | Landscape touch screen (designed at **1280 × 800**, scales to any size) | Visitors tap here. Arabic first, AR / EN switch. |
| `display.html` | **1.5 m round LED, 576 × 576** (display only) | Mirrors every choice with the animated circle. |
| `index.html` | Launcher | Opens either page, or both. |

## How it behaves

- **The circle never leaves the screen.** At home it is made of the three building-block shapes (Digital foundation · Connected ecosystem · Artificial intelligence). Each block is already split into the parts it opens into (5 · 13 · 4), and the outcome band closes the circle.
- **Tap a block:** it turns to the top, grows and pops forward, and its parts show inside it in a new colour. The other blocks and the outcome band stay, faded and pulled back.
- **Tap a part:** it widens inside the block and shows its components as slices. The other parts fade into thin slices.
- **Tap a component:** it pops out of its slice, and its code, name and one line show under the circle.
- **Connect** on each block → after all three, the **finale** lights every slice and the outcome band (3/3).
- **Show as one platform** lights every part together (the foundation architecture / the AI end-to-end view on the touch screen).
- **Live demo: document check** (AI block, and the use case "AI document intelligence for notary services"): the paper floats in front of the circle and runs the original site's six steps — file checks, QR code, signature (drawn live), reading ID (card slides in, fields type in), safety check, officer decides. All paper and ID data is a sample.
- **Idle 45 s** → guided tour plays by itself on both screens (attract → each block → demo → finale). Any touch hands control back.

## Run it

It is a static site (no build). ES modules need a local web server:

```bash
npm start            # http://localhost:8080   (or: python3 -m http.server 8080)
```

Open `http://localhost:8080/controller.html` on the touch screen and `http://localhost:8080/display.html` on the round LED, **in the same browser**. They link automatically (BroadcastChannel). Works fully offline once loaded; fonts and images are bundled.

### Kiosk on one PC with two outputs (Chrome / Edge)

```bash
# touch screen (primary output)
chrome --kiosk --app=http://localhost:8080/controller.html --window-position=0,0 --user-data-dir=/tmp/ctl
# round LED (second output, e.g. starting at x = 1920)
chrome --kiosk --app=http://localhost:8080/display.html --window-position=1920,0 --user-data-dir=/tmp/ctl
```

Use the **same** `--user-data-dir` for both so they share one browser profile and stay linked.

### Two computers

```bash
npm install && npm run relay     # on one machine → ws://<its-ip>:8787
```

Then open `controller.html?relay=ws://<ip>:8787` and `display.html?relay=ws://<ip>:8787`.

## URL options

| Option | Page | Effect |
|---|---|---|
| `?idle=45` | controller | Seconds without a touch before the guided tour starts. |
| `?size=576` | display | Draw the circle at an exact pixel size (default: fit the window). |
| `?x=0&y=0` | display | Pin the circle at a pixel offset — for LED processors that map a region of the desktop. |
| `?relay=ws://…` | both | Link over the network instead of inside one browser. |

## Files

```
index.html  controller.html  display.html
css/style.css        shared + round display + document demo
css/controller.css   touch screen
js/data.js           ALL content (edit text here)
js/circle.js         the circle renderer (shared by both screens)
js/anim.js           tweening between states
js/docdemo.js        the document-check demo
js/controller.js     touch screen logic, guided tour, idle reset
js/display.js        round display
js/sync.js           links the two screens
server/relay.mjs     optional network relay
assets/              fonts, background
```

## Content notes

- English text is the content pack's own wording. **Arabic labels are to be confirmed by the client**; the one-line descriptions are English only until the client sends Arabic.
- Connected ecosystem: the pack says **74 planned integrations** (the earlier site said 78) — confirm.
- AI hosting: slide 7 says the Ministry's data centre, slide v1.1 says GovCloud (FedNet) — confirm.
- No product or vendor names; the paper and ID card in the demo carry sample data only.
