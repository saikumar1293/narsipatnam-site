# My Town: Narsipatnam

An interactive 3D miniature of Narsipatnam, Andhra Pradesh, built on the town's real street map. It is a static website: plain HTML, CSS and JavaScript, with no build step and no server code.

## What's in the folder

| Path | What it is |
|---|---|
| `index.html` | The page |
| `css/styles.css` | All styling |
| `js/app.js` | The 3D town, the landmarks, the detail pages and the UI |
| `js/vendor/` | three.js 0.160 (MIT licence), bundled so the site needs no CDN |
| `data/nsp.json` | Map data: roads, water, about 10,400 buildings, places (about 400 KB) |
| `favicon.svg`, `og.jpg` | Tab icon and the image shown when the link is shared |
| `tools/make-single-file.py` | Optional: builds a one-file preview of the site |

The only outside request is Google Fonts. If the fonts are blocked, the page falls back to system fonts and still works.

## Run it on your computer

The page loads `data/nsp.json` with `fetch`, so opening `index.html` directly from disk will not work. Serve the folder instead:

```bash
cd narsipatnam-site
```

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Put it live

Any static host works. Upload the whole folder as it is.

- **Netlify:** drag the folder onto https://app.netlify.com/drop.
- **GitHub Pages:** push the folder to a repository, then go to Settings → Pages and serve from the branch root.
- **Vercel or Cloudflare Pages:** import the repository. There is no build command, and the output directory is the root.

Each landmark has its own link, for example `/#busstand`, `/#cmr` or `/#police`.

## Editing

- **Landmarks:**
  - The original eight have hand-made models in `MODELS` and their text in `LANDMARKS`, both in `js/app.js`.
  - The rest are listed in `GL`. Each entry gives an id, name, subtitle, Telugu name, category, model type, position (in map units) and options.
  - Positions use the board's coordinates: 1 unit = 20 m, and the origin is at 17.6610° N, 82.6140° E. x grows to the east and z grows to the south.
- **Look and feel:** the colours are in `PAL` in `js/app.js`, and the page styling is in `css/styles.css`.

## Credits and licences

- **Map data:** © OpenStreetMap contributors, available under the Open Database Licence (ODbL), via the Overture Maps Foundation (release 2026-11-18). The credit is shown on the page and must stay visible.
- **three.js:** MIT licence; see `js/vendor/THREE-LICENSE.txt`.
- **Accuracy:**
  - Building heights are not in the data, so they are drawn.
  - The landmark models are stylised.
  - CMR Shopping Mall is placed from local knowledge, because the map data does not include it.
  - The descriptions are general and have not been checked against published sources.
