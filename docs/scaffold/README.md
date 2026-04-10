# Scaffold step (Phase 1)

This folder records the **initial project scaffold** for the Ditto Insurance Marketing Analytics Dashboard.

## What was added

- **Entry:** `index.html` — shell with sidebar, header (date range mock, theme toggle, AI Insights), main grid placeholder; Chart.js 4.x (CDN); fonts (Satoshi via Fontshare, Inter via Google Fonts); theme bootstrap script in `<head>` to reduce flash of wrong theme.
- **Styles:** `styles/main.css` aggregates architecture CSS partials from `css/` (`reset`, `tokens`, `themes`, `layout`, `components`). Design tokens use `[data-theme="light"|"dark"]` on `<html>`.
- **Scripts:** `js/main.js` (bootstrap), `js/theme.js` (toggle + `localStorage`), plus stub modules under `js/charts/`, `js/data/`, `js/kpi/`, `js/table/`, `js/insights/` matching `docs/architecture.md`.
- **Tests:** `tests/` with Jest config (`tests/jest.config.cjs`) and placeholder `*.test.js` files.
- **Package:** `package.json` with **Jest** as the only dependency; `npm test` runs Jest.

## Deviations / notes

- **CSS entry:** The plan called for multiple linked stylesheets; the scaffold uses **one** `<link href="styles/main.css">` that `@import`s the `css/*` partials so tokens and layout stay aligned with the architecture file tree.
- **Responsive sidebar:** The sidebar is hidden below `900px` width; a mobile nav can be added in a later phase.

## Definition of done (this step)

- [x] Opening `index.html` shows sidebar + header + main placeholder.
- [x] Theme toggle switches `data-theme` on `<html>` and persists via `localStorage`.
- [x] No JS errors in the console on load (chart modules are not imported until charts are built).
- [x] `npm install` completes without errors.
