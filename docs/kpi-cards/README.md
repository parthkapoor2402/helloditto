# KPI cards step

This folder documents the **KPI cards** slice of the Ditto Pulse dashboard.

## Files added or updated

| File | Role |
|------|------|
| `js/data.js` | Central mock `DASHBOARD_DATA` (`kpis`, `monthlyLeads`, `budgetAllocation`, `campaigns`, `geoVsPaid`). |
| `js/kpi.js` | `renderKPICards(data)` — builds four cards into `#kpi-grid` with inline SVG icons and trend badges. |
| `css/kpi.css` | Responsive grid, card surface/shadow, pill trend badges (green good / red bad). |
| `styles/main.css` | Imports `css/kpi.css`. |
| `index.html` | `#kpi-grid` in main content; module script imports `data.js` + `kpi.js` and calls `renderKPICards(DASHBOARD_DATA)`. |

## Behaviour notes

- **Formatting:** Total leads use grouped digits; conversion is `x.x%`; CPL is `₹` with Indian grouping; revenue uses **lakhs** (`₹…L`, 1 L = 1,00,000).
- **CPL trend:** Lower CPL is better, so a **negative** `cplChange` is shown as **good** (green); a positive change is **bad** (red).
- **Other KPIs:** Positive growth is good (green); negative is bad (red).

## Definition of done

- [x] Four KPI cards render on load.
- [x] CPL savings (−5.2%) shows green; inverted logic for CPL only.
- [x] Grid: 1 / 2 / 4 columns by viewport width.
- [x] No console errors from this feature (standalone module alongside `main.js`).
