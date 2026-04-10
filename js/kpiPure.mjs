const LAKH = 100_000;

/** @param {number} n */
export function formatLeadCount(n) {
  return new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0));
}

/** @param {number} n */
export function formatCPL(n) {
  const v = Math.round(Number(n) || 0);
  return `₹${new Intl.NumberFormat("en-IN").format(v)}`;
}

/**
 * Revenue in ₹ with lakh suffix (1 L = 1,00,000).
 * @param {number} n
 */
export function formatRevenue(n) {
  const rupees = Number(n) || 0;
  const lakhs = rupees / LAKH;
  const rounded = Math.round(lakhs * 100) / 100;
  return `₹${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(rounded)}L`;
}

/**
 * Semantic trend class for styling: "positive" = favorable, "negative" = unfavorable.
 * When isInversed (CPL), a negative change is favorable.
 * @param {number} change
 * @param {boolean} [isInversed=false]
 * @returns {"positive"|"negative"}
 */
export function getTrendClass(change, isInversed = false) {
  const n = Number(change);
  if (n === 0) return "positive";
  if (!isInversed) {
    return n < 0 ? "negative" : "positive";
  }
  return n < 0 ? "positive" : "negative";
}

/**
 * Arrow reflects the raw direction of change (not flipped by isInversed).
 * @param {number} change
 * @param {boolean} [_isInversed]
 * @returns {"↑"|"↓"}
 */
export function getTrendIcon(change, _isInversed = false) {
  void _isInversed;
  const n = Number(change);
  if (n === 0) return "↑";
  return n > 0 ? "↑" : "↓";
}
