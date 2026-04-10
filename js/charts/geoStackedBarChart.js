import { getDefaultChartOptions } from "./chartDefaults.js";

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} data
 * @param {object} [extraOptions]
 * @returns {import("chart.js").Chart | null}
 */
export function createGeoStackedBarChart(ctx, data, extraOptions = {}) {
  if (typeof Chart === "undefined") return null;
  const isDark =
    document.documentElement.getAttribute("data-theme") === "dark";
  return new Chart(ctx, {
    type: "bar",
    data,
    options: {
      ...getDefaultChartOptions(isDark),
      scales: {
        x: { stacked: true },
        y: { stacked: true },
      },
      ...extraOptions,
    },
  });
}
