/** @typedef {{ month: string, geoTraffic: number, paidTraffic: number, totalLeads?: number }} GeoPaidRow */

/**
 * GEO as a percentage of total traffic (0–100).
 * @param {number} geoTraffic
 * @param {number} totalTraffic
 * @returns {number}
 */
export function calculateGEOShare(geoTraffic, totalTraffic) {
  const t = Number(totalTraffic);
  if (!Number.isFinite(t) || t <= 0) return 0;
  const g = Number(geoTraffic);
  if (!Number.isFinite(g)) return 0;
  return (g / t) * 100;
}

/**
 * @param {number} geoSharePercent
 * @returns {"strong"|"growing"|"attention"}
 */
export function getGEOStatus(geoSharePercent) {
  const p = Number(geoSharePercent);
  if (!Number.isFinite(p)) return "attention";
  if (p > 30) return "strong";
  if (p >= 15) return "growing";
  return "attention";
}

/**
 * Month name with the highest GEO traffic (ties: first occurrence wins).
 * @param {GeoPaidRow[]|null|undefined} geoVsPaidArray
 * @returns {string|null}
 */
export function getBestGEOMonth(geoVsPaidArray) {
  if (!geoVsPaidArray?.length) return null;
  const best = geoVsPaidArray.reduce(
    (a, r) =>
      Number(r.geoTraffic) > Number(a.geoTraffic) ? r : a,
    geoVsPaidArray[0],
  );
  return best?.month != null ? String(best.month) : null;
}

/**
 * Percent change in GEO traffic from the first row to the last row.
 * @param {GeoPaidRow[]|null|undefined} geoVsPaidArray
 * @returns {number}
 */
export function calculateYoYGrowth(geoVsPaidArray) {
  if (!geoVsPaidArray || geoVsPaidArray.length < 2) return 0;
  const first = Number(geoVsPaidArray[0]?.geoTraffic) || 0;
  const last = Number(
    geoVsPaidArray[geoVsPaidArray.length - 1]?.geoTraffic,
  );
  if (first === 0) return 0;
  return ((last - first) / first) * 100;
}
