import { getDefaultChartOptions } from "./chartDefaults.js";

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} data
 * @param {object} [extraOptions]
 * @returns {import("chart.js").Chart | null}
 */
export function createLeadForecastChart(ctx, data, extraOptions = {}) {
  if (typeof Chart === "undefined") return null;
  const isDark =
    document.documentElement.getAttribute("data-theme") === "dark";
  return new Chart(ctx, {
    type: "line",
    data,
    options: { ...getDefaultChartOptions(isDark), ...extraOptions },
  });
}
