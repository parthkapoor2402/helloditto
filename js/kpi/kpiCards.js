/**
 * Bind KPI aggregates to card elements (Phase 3).
 * @param {HTMLElement | null} container
 * @param {Record<string, unknown>} kpi
 */
export function renderKpis(container, kpi) {
  if (!container) return;
  container.dataset.kpi = JSON.stringify(kpi ?? {});
}
