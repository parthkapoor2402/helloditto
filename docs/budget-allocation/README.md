# Budget allocation (donut + table)

This folder documents the **Budget Allocation** card: doughnut chart, custom legend, and performance mini-table.

## Files

| Path | Role |
|------|------|
| `js/budgetPure.mjs` | Pure helpers: `calculateTotalBudget`, `getTopChannel` (by budget), `calculateCPLByChannel`, `validateAllocationSums100` (Jest in `tests/unit/budget.test.js`). |
| `js/budget.js` | Re-exports pure helpers + `renderBudgetChart(data)` — doughnut from `budgetAllocation`, HTML legend, `budgetPerformance` table, center total in lakhs, theme-aware tooltip/slice borders. |
| `js/data.js` | `budgetAllocation` (percent split) + `budgetPerformance` (table rows). |
| `css/budget.css` | Card, chart size, legend grid, striped table. |
| `css/charts-grid.css` | Two-column layout with `forecast`; single column below `1024px`. |
| `index.html` | `.charts-grid` with forecast + `#budget-section` (`#budget-chart`, `#budget-legend`, `#budget-table-body`). |

## Chart

- **Colors:** Google Ads `#14b8a6`, Meta `#6366f1`, SEO `#f59e0b`, Direct `#ef4444`.
- **Slices:** Sized by **budget** amounts (sums to total ₹10,00,000 → center **`₹10L`**).
- **Center:** Custom plugin draws total budget (lakhs) using `--color-text` / `--font-body`.
- **Legend (below chart):** Dot + channel + `%` + INR budget (DOM).
- **Tooltip:** Title = channel; body = budget in ₹ and % of total.
- **Theme:** `MutationObserver` on `data-theme` updates tooltip colors and slice border (matches `--color-surface`).

## Table

Columns: **Channel | Budget | Leads Generated | CPL** — four rows from `budgetPerformance`, alternating row backgrounds.

## Layout

`charts-grid` → two equal columns on desktop; stacks on narrow viewports (`max-width: 1023px` single column).
