# Lead forecast chart

This folder documents the **Lead Forecast 2025** line chart slice.

## Files

| Path | Role |
|------|------|
| `js/forecastPure.mjs` | Pure helpers: `getPeakMonth`, `getAverageLeads`, `getLeadGrowthRate`, `buildChartDatasets` (tested in Jest). |
| `js/forecast.js` | Re-exports pure helpers + `renderForecastChart(data)` — Chart.js chart, summary stats, theme sync via `MutationObserver` on `data-theme`. |
| `css/forecast.css` | Card layout: title left, summary right, chart container height. |
| `css/themes.css` | `--chart-grid` for axis/grid lines (light vs dark). |
| `styles/main.css` | Imports `forecast.css`. |
| `index.html` | `#forecast-section` with `#forecast-chart` canvas; module imports `renderForecastChart(DASHBOARD_DATA)`. |

## Behaviour

- **Datasets:** Actual Leads — teal `#14b8a6`, area fill 20% opacity; Forecast — dashed line, color from `--color-text-muted`, no fill.
- **Axes:** Month labels on X; Y ticks use `en-US` comma grouping.
- **Options:** `tension: 0.4`, `pointRadius: 0`, hover points enabled, `responsive: true`, `maintainAspectRatio: false`, legend top, tooltip `mode: 'index'` with formatted values for both series.
- **Summary:** Peak month = month with max `leads`; average = rounded mean of `leads`.
- **Theme:** On `data-theme` change, grid/tick/legend/tooltip colors refresh from CSS variables (`--color-text`, `--color-text-muted`, `--color-border`, `--color-surface`, `--chart-grid`).

## Run

Open `index.html` via a static server so ES modules resolve; toggle light/dark in the header to verify chart chrome updates.
