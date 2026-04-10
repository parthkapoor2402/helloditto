/**
 * Gemini API insights (Phase 7).
 * @param {{ apiKey: string, dashboardSummary: string }} _input
 * @returns {Promise<string>}
 */
export async function fetchInsights(_input) {
  return "";
}

/**
 * @param {HTMLElement | null} panelEl
 * @param {string} text
 */
export function renderInsights(panelEl, text) {
  if (!panelEl) return;
  panelEl.textContent = text;
}
