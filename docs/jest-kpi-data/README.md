# Jest unit tests — KPI & data

This folder documents the **unit test** slice for KPI formatting/trend helpers and mock dashboard data.

## Files

| Path | Role |
|------|------|
| `js/kpiPure.mjs` | **Source of truth** for pure helpers: `formatLeadCount`, `formatCPL`, `formatRevenue`, `getTrendClass`, `getTrendIcon` (no DOM). Loaded by `js/kpi.js` in the browser. |
| `js/kpi.js` | Re-exports the pure helpers and defines `renderKPICards` (DOM). |
| `tests/unit/kpi.test.js` | Jest tests for `kpiPure.mjs`. |
| `tests/unit/mockData.cjs` | CommonJS `module.exports = { DASHBOARD_DATA }` — parity with `js/data.js`. |
| `tests/unit/mockData.js` | ESM shim: `createRequire` + `require('./mockData.cjs')` then `export { DASHBOARD_DATA }`. Needed because `package.json` has `"type": "module"` (plain `.js` cannot use `module.exports`). |
| `tests/unit/data.test.js` | Shape tests for `DASHBOARD_DATA` (via `mockData.js`). |

## Tooling

- **`package.json`**: `"type": "module"` so app `js/*.js` and test `*.test.js` are native ESM.
- **`npm test`**: runs `node --experimental-vm-modules ./node_modules/jest/bin/jest.js --config tests/jest.config.cjs` (required for Jest to load ESM under Node).
- **`formatLeadCount`**: uses `en-US` so `1,000,000` uses Western grouping (not `10,00,000` from `en-IN`).
- **`getTrendClass(change, isInversed)`** — CPL uses `isInversed: true` so a **negative** change is **positive** (favorable).
- **`getTrendIcon`** reflects the **raw** sign of `change`; it does not flip when `isInversed` is true.

## Run

```bash
npm test
```

Optional: `npm test -- tests/unit --verbose`
