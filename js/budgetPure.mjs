/** @typedef {{ channel: string, budget: number, percentage: number }} BudgetAllocRow */

/**
 * @param {BudgetAllocRow[]|null|undefined} allocationArray
 * @returns {number}
 */
export function calculateTotalBudget(allocationArray) {
  if (!allocationArray?.length) return 0;
  return allocationArray.reduce(
    (sum, row) => sum + Number(row.budget ?? 0),
    0,
  );
}

/**
 * Channel name with the highest budget (ties: first winning row in reduce order).
 * @param {BudgetAllocRow[]|null|undefined} allocationArray
 * @returns {string|null}
 */
export function getTopChannel(allocationArray) {
  if (!allocationArray?.length) return null;
  const best = allocationArray.reduce((a, row) =>
    Number(row.budget) > Number(a.budget) ? row : a,
  allocationArray[0],
  );
  return best?.channel != null ? String(best.channel) : null;
}

/**
 * Cost per lead: budget ÷ leads, rounded to nearest integer.
 * @param {number} budget
 * @param {number} leadsGenerated
 * @returns {number}
 */
export function calculateCPLByChannel(budget, leadsGenerated) {
  const leads = Number(leadsGenerated);
  if (!Number.isFinite(leads) || leads === 0) {
    return Number.POSITIVE_INFINITY;
  }
  const b = Number(budget);
  if (!Number.isFinite(b)) return Number.POSITIVE_INFINITY;
  return Math.round(b / leads);
}

/**
 * @param {BudgetAllocRow[]|null|undefined} allocationArray
 * @returns {boolean}
 */
export function validateAllocationSums100(allocationArray) {
  if (!allocationArray?.length) return false;
  const sum = allocationArray.reduce(
    (acc, row) => acc + Number(row.percentage ?? 0),
    0,
  );
  return sum === 100;
}
