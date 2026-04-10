# GEO vs paid traffic (stacked bar)

This folder documents the **GEO vs Paid Traffic** section: stacked bar chart + **GEO Insights** panel.

## Files

| Path | Role |
|------|------|
| `js/geo.js` | `renderGEOChart(data)` — stacked bar from `data.geoVsPaid`, fills insight elements, theme `MutationObserver`. |
| `css/geo.css` | ~70/30 grid on desktop (`7fr` / `3fr` ≥960px), stacked on smaller viewports; card + insights styles. |
| `js/data.js` | `geoVsPaid`: 12 rows `{ month, geoTraffic, paidTraffic, totalLeads }`. |
| `index.html` | `#geo-section`, `#geo-chart`, insight spans `#geo-share-latest`, `#geo-growth-yoy`, `#geo-best-month`, `#geo-trend`. |

## Chart

- **Stacked bar** (Chart.js): **GEO Traffic** teal `#14b8a6`, **Paid Traffic** indigo `#6366f1`.
- **X:** month labels; **Y:** traffic counts (comma-formatted ticks).
- **Tooltip:** each segment value + **GEO share** line (`geo / (geo + paid)` as %).

## GEO Insights (computed)

| Metric | Logic |
|--------|--------|
| **GEO share (latest month)** | Last row: `geoTraffic / (geoTraffic + paidTraffic)` × 100. |
| **GEO growth YoY** | Mock proxy: **Jan → Dec** % change in `geoTraffic` (title tooltip explains). Shows `—` if Jan GEO is 0. |
| **Best GEO month** | Month with maximum `geoTraffic`. |
| **Trend** | Latest-month GEO share: **>30%** 🟢 Strong GEO presence; **15–30%** 🟡 Growing; **&lt;15%** 🔴 Needs attention. |

## Layout

Placed **below** the campaign table. Desktop: chart card ~**70%**, insights ~**30%**; narrow screens: single column (chart then insights).
