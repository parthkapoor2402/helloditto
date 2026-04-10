/** @typedef {{ month?: string, leads: number, forecast?: number }} MonthlyLeadRow */

/**
 * Month name for the row with the highest `leads`.
 * @param {MonthlyLeadRow[]|null|undefined} monthlyLeadsArray
 * @returns {string}
 */
export function getPeakMonth(monthlyLeadsArray) {
  if (!monthlyLeadsArray?.length) return "N/A";
  const best = monthlyLeadsArray.reduce(
    (a, r) => (Number(r.leads) > Number(a.leads) ? r : a),
    monthlyLeadsArray[0],
  );
  return best?.month != null ? String(best.month) : "N/A";
}

/**
 * Rounded average of `leads` across all rows.
 * @param {MonthlyLeadRow[]|null|undefined} monthlyLeadsArray
 * @returns {number}
 */
export function getAverageLeads(monthlyLeadsArray) {
  if (!monthlyLeadsArray?.length) return 0;
  const sum = monthlyLeadsArray.reduce(
    (acc, r) => acc + Number(r.leads ?? 0),
    0,
  );
  return Math.round(sum / monthlyLeadsArray.length);
}

/**
 * Percent change from first month `leads` to last month `leads`.
 * @param {MonthlyLeadRow[]|null|undefined} monthlyLeadsArray
 * @returns {number}
 */
export function getLeadGrowthRate(monthlyLeadsArray) {
  if (!monthlyLeadsArray || monthlyLeadsArray.length < 2) return 0;
  const first = Number(monthlyLeadsArray[0]?.leads);
  const last = Number(
    monthlyLeadsArray[monthlyLeadsArray.length - 1]?.leads,
  );
  if (!Number.isFinite(first) || !Number.isFinite(last)) return 0;
  if (first === 0) return 0;
  return ((last - first) / first) * 100;
}

/**
 * @param {MonthlyLeadRow[]|null|undefined} monthlyLeadsArray
 * @returns {{ labels: string[], actual: number[], forecast: number[] }}
 */
export function buildChartDatasets(monthlyLeadsArray) {
  const rows = monthlyLeadsArray ?? [];
  return {
    labels: rows.map((r) => (r.month != null ? String(r.month) : "")),
    actual: rows.map((r) => Number(r.leads)),
    forecast: rows.map((r) => Number(r.forecast ?? 0)),
  };
}
