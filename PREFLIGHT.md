# Pre-flight checklist (before deployment)

Run the dashboard locally: `npm start`, then open **http://localhost:3000/** (or **http://127.0.0.1:3000/**).

## Manual checks

- [ ] **Browser console** — Open DevTools → Console. There should be **0 errors** (warnings from extensions are OK).
- [ ] **KPI cards** — Four KPI tiles render with numbers and trend labels.
- [ ] **Lead Forecast chart** — Chart.js line/area chart renders; peak month and average labels are filled.
- [ ] **Budget chart** — Doughnut or bar chart renders; legend and performance table populate.
- [ ] **Campaign Performance** — Table renders with all campaigns; **column headers are clickable** for sorting (asc/desc).
- [ ] **Campaign CSV** — **Export CSV** downloads a `.csv` file with campaign rows.
- [ ] **Filter pills** — **All / Active / Paused / Ended** (or equivalent) filter the table without errors.
- [ ] **GEO vs Paid** — Stacked bar chart renders; GEO insights panel shows share, growth, best month.
- [ ] **Theme** — **Theme** toggles **dark / light**; charts and layout remain readable.
- [ ] **AI Insights** — Scroll to **Gemini AI Recommendations** (or use header **AI Insights**). Enter a **valid Gemini API key**, click **Generate Insights**; loading skeleton appears, then **three insight cards** (or a clear error if the key is invalid).
- [ ] **Responsive** — Narrow the window; main content scrolls and sections remain usable.

## Automated checks

- [ ] `npm test` — All unit and integration tests pass. This project uses `"type": "module"`; the npm script runs **Jest** with `NODE_OPTIONS=--experimental-vm-modules` (via `cross-env`) so ESM tests load correctly. Plain `jest` without that flag will fail here.

## Five main sections (visible on one scroll)

1. KPI grid  
2. Lead Forecast + Budget (charts row)  
3. Campaign Performance  
4. GEO vs Paid  
5. Gemini AI Recommendations  

## Notes

- Serve the app over **http://localhost** (not `file://`) so ES modules and the Gemini API `fetch` work.
- Do not commit API keys; the insights field is not persisted by the app.
