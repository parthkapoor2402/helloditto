# Campaign performance table

This folder documents the **Campaign Performance** full-width card: filters, sortable table, CSV export.

## Files

| Path | Role |
|------|------|
| `js/campaignsPure.mjs` | Pure helpers: `sortCampaigns`, `filterCampaignsByStatus`, `generateCSVContent`, `getRoasClass`, `CAMPAIGN_COLUMNS` (see `tests/unit/campaigns.test.js`). |
| `js/campaigns.js` | Re-exports pure helpers + `renderCampaignTable(data)` — filters, sortable `<thead>`, CSV download uses `generateCSVContent` (+ BOM in the blob). |
| `css/campaigns.css` | Card layout, filter pills, table, badges, ROAS colors, horizontal scroll on small screens. |
| `js/data.js` | `campaigns` array (6 rows: name, channel, spend, leads, ctr, cpl, roas, status). |
| `index.html` | `#campaigns-section` with export button, `#campaigns-filters`, `#campaigns-thead` / `#campaigns-tbody`. |

## Features

- **Columns:** Campaign Name, Channel, Spend, Leads, CTR, CPL, ROAS, Status — all **sortable** (▲/▼ on active column; first click **asc**, same column toggles **desc**).
- **Filters:** All | Active | Paused | Ended (matches `status` string).
- **Status badges:** Active (green), Paused (amber/yellow), Ended (gray); unknown statuses use gray.
- **ROAS color:** `> 3` green, `1.5–3` yellow, `< 1.5` red (dark theme variants included).
- **Channel:** Colored dot + name (same palette as budget: Google Ads, Meta, SEO, Direct).
- **Row hover:** Muted surface highlight.
- **Export CSV:** UTF-8 BOM for Excel; filename `campaign-performance.csv`.

## Layout

Placed **below** the two-column charts grid (`forecast` + `budget`). Table uses `min-width` + horizontal scroll on narrow viewports.
