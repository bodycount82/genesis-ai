# Genesis AI website

The website of Genesis AI, served by GitHub Pages: https://bodycount82.github.io/genesis-ai/

Plain HTML, CSS and JavaScript. No build step and no outside scripts.

## Branches

- `develop`: work happens here.
- `main`: what visitors see. "Update website" in the workspace moves `main` to `develop`.

## Pages

Each page has two files. `name.html` is the frame (address bar, music, page changes without a reload);
`name.view.html` is the page itself. **Edit the `.view.html` file.**

| Page | What it shows |
|---|---|
| `index` | The landing page: one 3D flight from the Earth to the download |
| `memory` | How his memory works, with the real forgetting formula to play with |
| `modes` | Chat, Autonomy, Work and Missions |
| `genesis` | Who he is, and the open question |
| `honesty` | What is not claimed, and what evidence is missing |
| `tutorials/` | Step by step lessons with pictures of the real program |

The other `.html` files in this folder are from June 2026. No current page links to them.

## Files in `assets/`

| File | What it does |
|---|---|
| `releases.js` | **The one place for versions, download links and the "New in" text** |
| `style.css` | Colours and shared parts; `body.dread` turns a page red at Autonomy |
| `site-shell.js`, `shell-guard.js`, `site-shell.css` | The frame around every page |
| `primary-nav.*`, `common.js`, `genesis-score.js` | Navigation, small effects, music |
| `showcase.*`, `showcase/` | Pictures of the desktop and phone apps |
| `cinema.js` | The film look of all 3D scenes, and the automatic picture quality |
| `presence.js`, `cortex.js` | The face with the skull under it, and the shape of the brain |
| `descent.js`, `descent.css` | The scene of the landing page |
| `self.js` | The scene of the Genesis page |
| `3d/` | three.js r160, Earth pictures and the two sculptures |

## Look at it on your own computer

```powershell
python -m http.server 8931 --bind 127.0.0.1
```

Then open http://127.0.0.1:8931/index.html. Before a release, look at every page on a wide window, on a phone
size, with "reduce motion" switched on, and without WebGL.
