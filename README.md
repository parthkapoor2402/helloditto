# Ditto Pulse — Insurance Marketing Analytics Dashboard

Static single-page app (HTML, CSS, vanilla JS). Charts use [Chart.js](https://www.chartjs.org/) from a CDN. Tests use Jest in Node.

## Live demo

**https://parthkapoor2402.github.io/ditto_pulse_dashboard/**

Published with [GitHub Pages](https://pages.github.com/) from the `main` branch (root). If the link returns 404, enable Pages under **Settings → Pages** and wait a minute or two. Full steps: [docs/GITHUB_PAGES.md](docs/GITHUB_PAGES.md).

## Run locally

Serve the repo root so ES modules resolve correctly:

```bash
npm install
npm start
```

Then open **http://localhost:3000** (or the port shown in the terminal). Alternatively: `npx --yes serve .`

## Tests

```bash
npm install
npm test
```

## Fonts

- **Satoshi** — [Fontshare](https://www.fontshare.com/fonts/satoshi)
- **Inter** — [Google Fonts](https://fonts.google.com/specimen/Inter) (fallback)

## Scaffold note

Phase 1 layout and theme toggle are documented in `docs/scaffold/README.md`.
