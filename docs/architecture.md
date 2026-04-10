# Insurance Marketing Analytics Dashboard — Architecture & Plan

> Static single-page web app. Pure HTML/CSS/JS, Chart.js via CDN, Jest in Node for tests, GitHub Pages–hostable, no build step. AI Insights (Gemini) in Phase 7.

---

## 1. File / folder architecture

```
ditto_pulse_dashboard/
├── index.html                 # Single entry: shell, CDN links (Chart.js), root mount
├── README.md                  # How to run locally, run tests, deploy to GitHub Pages
├── .gitignore                 # Node (node_modules, coverage), OS junk
│
├── css/
│   ├── tokens.css             # CSS variables: colors, spacing, radii, typography (light + dark)
│   ├── reset.css              # Minimal normalize / box-sizing
│   ├── layout.css             # App shell: header, main grid, panels, responsive breakpoints
│   ├── components.css         # KPI cards, table, insights panel, toggles, loading/error states
│   └── themes.css             # Dark/light overrides (class on <html> or <body>)
│
├── js/
│   ├── main.js                # Bootstrap: load data, init theme, wire charts & UI
│   ├── config.js              # Constants: chart colors, channel labels, API feature flag
│   ├── state.js               # Lightweight app state (theme, loading, errors)
│   ├── theme.js               # Read/write theme preference (localStorage + system pref)
│   ├── dom.js                 # Query helpers / element refs (optional thin layer)
│   ├── formatters.js          # Number/percent/currency formatting for UI
│   ├── charts/
│   │   ├── chartDefaults.js   # Shared Chart.js options (fonts, grid, tooltips, responsive)
│   │   ├── leadForecastChart.js
│   │   ├── budgetDonutChart.js
│   │   └── geoStackedBarChart.js
│   ├── table/
│   │   └── campaignTable.js   # Render & sort campaign performance table
│   ├── kpi/
│   │   └── kpiCards.js        # Bind KPI values to DOM
│   ├── insights/
│   │   └── geminiInsights.js  # Phase 7: fetch + render AI panel (guarded if no key)
│   └── data/
│       ├── mockData.js        # Inlined mock objects (or re-export aggregator)
│       ├── loadData.js        # Returns unified dashboard payload from mock (future: swap source)
│       └── shapes.js          # JSDoc typedefs only (comments) — documents contracts; no runtime
│
├── assets/
│   └── favicon.ico            # Optional tab icon
│
└── tests/                     # Jest runs in Node only; not loaded by browser
    ├── jest.config.cjs        # testEnvironment: node, module paths if needed
    ├── setupTests.js          # Optional: polyfills, fake timers
    ├── formatters.test.js
    ├── loadData.test.js       # Mock payload shape & aggregations if any
    ├── theme.test.js          # Preference parsing / class name logic (pure functions)
    ├── chartDefaults.test.js  # If you export pure option builders
    └── geminiInsights.test.js # Mock fetch; Phase 7 (can stub network)
```

### Purpose summary

| Path | Purpose |
|------|--------|
| `index.html` | Document structure, semantic regions for KPI / charts / table / insights, script order |
| `css/tokens.css` | Single source of truth for design tokens; theme switches flip variables |
| `css/*.css` | Presentation only; no business logic |
| `js/main.js` | Composition root: orchestration only |
| `js/config.js` | Magic strings and chart palette in one place |
| `js/state.js` | Tiny reactive or imperative state for UI updates |
| `js/theme.js` | Dark/light toggle + persistence |
| `js/formatters.js` | Testable pure functions |
| `js/charts/*.js` | One file per chart: create/update/destroy Chart.js instances |
| `js/table/campaignTable.js` | DOM table from data rows |
| `js/kpi/kpiCards.js` | Map aggregates to four cards |
| `js/insights/geminiInsights.js` | Optional Gemini call; graceful degradation |
| `js/data/*` | Mock data + single `loadData()` contract for the rest of the app |
| `tests/*` | Unit tests for logic that can run without a browser |

---

## 2. Tech stack (with reasons)

| Choice | Role | Why |
|--------|------|-----|
| **HTML** | Structure & entry | Matches “pure static,” works on GitHub Pages with zero build. |
| **CSS (files + variables)** | Layout & theming | No bundler; `tokens.css` + `themes.css` gives dark/light without JS frameworks. |
| **Vanilla JS (ES modules or classic IIFE)** | Behavior | No build step if you use **non-module scripts** and attach to `window`, or use **native ES modules** in modern browsers (still static). Prefer **`<script type="module">`** for clean separation without a compiler. |
| **Chart.js (CDN)** | Charts | Line, doughnut, stacked bar are first-class; one dependency; no React/Vue needed. |
| **Jest (Node)** | Tests | Runs logic (`formatters`, `loadData`, theme helpers) in CI/local without Puppeteer; keeps tests separate from “browser-only” chart glue if you limit test surface to pure functions. |
| **Gemini API (Phase 7)** | AI insights | HTTPS `fetch` from the browser; **API key exposure** is inherent for static sites—document env options (user-supplied key in UI, or build-time injection only if you add a step later; for “no build,” user-pasted key or public demo key with quotas). |

**GitHub Pages:** Serve repo root or `/docs`; all paths relative; no server routes.

---

## 3. JavaScript modules — list and exports

Assuming **ES modules** (`type="module"`). If you avoid modules, the same boundaries become `window.App.*` namespaces—exports below map to those objects.

| Module | Exports (named unless noted) |
|--------|------------------------------|
| `js/config.js` | `CHART_COLORS`, `CHANNEL_LABELS`, `FORECAST_MONTHS`, `BUDGET_SEGMENTS`, `GEMINI_MODEL` (string), `INSIGHTS_ENABLED` (bool from query/localStorage) |
| `js/state.js` | `createState()` or singleton `{ get, set, subscribe }` for `theme`, `loading`, `error` |
| `js/theme.js` | `getPreferredTheme()`, `setTheme(mode)`, `initThemeToggle(buttonEl)`, `applyTheme(mode)` |
| `js/dom.js` | `$(sel)`, `$$`(sel) or `refs` factory — optional |
| `js/formatters.js` | `formatCurrency(n)`, `formatPercent(n)`, `formatCompact(n)`, `formatCpl(n)` |
| `js/data/shapes.js` | *(comments only — no exports)* |
| `js/data/mockData.js` | `MOCK_KPI`, `MOCK_LEAD_FORECAST`, `MOCK_BUDGET_ALLOCATION`, `MOCK_CAMPAIGNS`, `MOCK_GEO_PAID` |
| `js/data/loadData.js` | `loadDashboardData()` → `Promise<DashboardPayload>` (sync is fine: `return Promise.resolve(...)`) |
| `js/charts/chartDefaults.js` | `getDefaultChartOptions(isDark)`, `destroyChartIfExists(chart)` |
| `js/charts/leadForecastChart.js` | `createLeadForecastChart(ctx, data, options)` → `Chart` instance |
| `js/charts/budgetDonutChart.js` | `createBudgetDonutChart(ctx, data, options)` → `Chart` |
| `js/charts/geoStackedBarChart.js` | `createGeoStackedBarChart(ctx, data, options)` → `Chart` |
| `js/kpi/kpiCards.js` | `renderKpis(containerEl, kpi)` |
| `js/table/campaignTable.js` | `renderCampaignTable(tbodyEl, rows)`, `setSort(columnKey)` optional |
| `js/insights/geminiInsights.js` | `fetchInsights({ apiKey, dashboardSummary })`, `renderInsights(panelEl, text \| html)` — keep `fetch` isolated for mocking in tests |
| `js/main.js` | **default** `init()` or side-effect import that calls `bootstrap()` |

---

## 4. Mock data shapes (fields per dataset)

**`MOCK_KPI`** (aggregates for cards)

- `totalLeads` — `number`
- `conversionRate` — `number` (0–1 or 0–100; pick one and document)
- `cpl` — `number` (cost per lead, currency units)
- `revenue` — `number`
- *(optional)* `periodLabel` — `string` (e.g. `"Last 30 days"`)

**`MOCK_LEAD_FORECAST`** (12-month line)

- `labels` — `string[]` length 12 (month names)
- `datasets` — array of:
  - `label` — `string` (e.g. `"Forecast"`, `"Actual"`)
  - `data` — `number[]` length 12
  - *(optional)* `borderColor`, `backgroundColor`, `tension`

**`MOCK_BUDGET_ALLOCATION`** (donut)

- `segments` — array of:
  - `channel` — `"google_ads" \| "meta" \| "seo" \| "direct"`
  - `label` — `string` (display)
  - `amount` — `number` (same currency as KPIs)
  - *(optional)* `percent` — `number` (derived in `loadData` if you prefer)

**`MOCK_CAMPAIGNS`** (table rows)

- Array of:
  - `channel` — `string`
  - `ctr` — `number` (0–1 or percent; be consistent)
  - `cpl` — `number`
  - `roas` — `number`
  - *(optional)* `spend`, `leads`, `conversions` for tooltips or future columns

**`MOCK_GEO_PAID`** (stacked bar: GEO vs paid traffic)

- `labels` — `string[]` (regions or states)
- `datasets` — array of:
  - `label` — `string` (e.g. `"Organic"`, `"Paid Search"`, `"Paid Social"`)
  - `data` — `number[]` (same length as `labels`)
  - *(optional)* `stack` — `string` (Chart.js stacking group)

**`DashboardPayload`** (what `loadData` returns)

- `kpi` — `MOCK_KPI`
- `leadForecast` — `MOCK_LEAD_FORECAST`
- `budget` — `MOCK_BUDGET_ALLOCATION`
- `campaigns` — `MOCK_CAMPAIGNS`
- `geoPaid` — `MOCK_GEO_PAID`
- *(optional)* `asOf` — `string` (ISO date) for footer

**Gemini input summary** (not mock file; built in Phase 7)

- Short string or JSON snapshot: KPIs + top/worst campaign + budget split — keep under token limits.

---

## 5. Component dependency map

Arrows mean **imports / calls** (browser runtime).

```
index.html
  └── main.js

main.js
  ├── config.js
  ├── state.js
  ├── theme.js
  ├── data/loadData.js
  │     └── data/mockData.js
  ├── formatters.js
  ├── kpi/kpiCards.js
  │     └── formatters.js
  ├── table/campaignTable.js
  │     └── formatters.js
  ├── charts/chartDefaults.js
  │     └── config.js
  ├── charts/leadForecastChart.js
  │     └── charts/chartDefaults.js
  ├── charts/budgetDonutChart.js
  │     └── charts/chartDefaults.js
  ├── charts/geoStackedBarChart.js
  │     └── charts/chartDefaults.js
  └── insights/geminiInsights.js (Phase 7)
        └── config.js
```

**Tests** (`tests/*.test.js`) depend only on **pure modules** they import (e.g. `formatters.js`, `loadData.js`, `theme.js` helpers)—not on `Chart` globals—so Jest stays in Node without jsdom unless you add it later.

---

## 6. Phased development plan (7 phases)

| Phase | Goal | Deliverables |
|-------|------|----------------|
| **1 — Shell & design system** | Page skeleton, tokens, responsive layout | `index.html` regions; `tokens.css`, `reset.css`, `layout.css`, `themes.css`; placeholder panels; empty `main.js` logging `loadData` |
| **2 — Data contract** | One source of truth for the UI | `mockData.js`, `loadData.js`, documented shapes; wire `main.js` to populate placeholders with raw JSON (debug) |
| **3 — KPI cards** | Four metrics, formatted | `formatters.js`, `kpiCards.js`, `components.css` for cards; unit tests for formatters |
| **4 — Charts** | All three Chart.js views | `chartDefaults.js` + three chart modules; canvas elements in HTML; theme-aware options; resize handling |
| **5 — Campaign table** | Sortable/readable table | `campaignTable.js`, table styles; optional column sort (client-side) |
| **6 — Theme & polish** | Dark/light, a11y, empty states | `theme.js`, toggle UI, `localStorage`, respect `prefers-color-scheme`; focus styles; loading/error for charts |
| **7 — AI insights** | Gemini panel | `geminiInsights.js`: input summary builder, `fetch` to Gemini REST, render markdown/plain text; API key input (localStorage) or query param **with clear security note**; `geminiInsights.test.js` with mocked `fetch`; graceful fallback when no key |

---

## Project features (reference)

- KPI cards: Total Leads, Conversion Rate, CPL, Revenue
- Lead Forecast Chart (line chart, 12 months)
- Budget Allocation Donut (Google Ads, Meta, SEO, Direct)
- Campaign Performance Table (CTR, CPL, ROAS per channel)
- GEO vs Paid Traffic breakdown (stacked bar chart)
- Dark/Light mode toggle
- AI Insights panel powered by Gemini API (Phase 7)

### Constraints

- Pure static files, no backend, no build step needed
- Hostable on GitHub Pages
- Tests run via Jest in Node.js (separate from browser files)
- All charts use Chart.js via CDN
