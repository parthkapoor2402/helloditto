/**
 * Render campaign performance rows into a tbody (Phase 5).
 * @param {HTMLTableSectionElement | null} tbody
 * @param {Array<Record<string, unknown>>} rows
 */
export function renderCampaignTable(tbody, rows) {
  if (!tbody) return;
  tbody.replaceChildren();
  for (const row of rows) {
    const tr = document.createElement("tr");
    tr.textContent = JSON.stringify(row);
    tbody.appendChild(tr);
  }
}
