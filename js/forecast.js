/** @typedef {{ month: string, leads: number, forecast: number }} MonthlyLeadRow */

import {
  buildChartDatasets,
  getAverageLeads,
  getPeakMonth,
} from "./forecastPure.mjs";

export {
  buildChartDatasets,
  getAverageLeads,
  getLeadGrowthRate,
  getPeakMonth,
} from "./forecastPure.mjs";

const ACTUAL_COLOR = "#14b8a6";
const ACTUAL_FILL = "rgba(20, 184, 166, 0.2)";

let forecastChart = null;
let themeObserver = null;

function formatTick(value) {
  return new Intl.NumberFormat("en-US").format(Number(value));
}

function readChartTheme() {
  const s = getComputedStyle(document.documentElement);
  return {
    text: s.getPropertyValue("--color-text").trim() || "#0f172a",
    muted: s.getPropertyValue("--color-text-muted").trim() || "#64748b",
    border: s.getPropertyValue("--color-border").trim() || "#e2e8f0",
    surface: s.getPropertyValue("--color-surface").trim() || "#ffffff",
    grid:
      s.getPropertyValue("--chart-grid").trim() ||
      "rgba(100, 116, 139, 0.2)",
  };
}

/**
 * @param {import("chart.js").Chart} chart
 */
function applyChartTheme(chart) {
  if (!chart?.options) return;
  const t = readChartTheme();
  const { options } = chart;

  options.plugins.legend.labels.color = t.text;

  options.scales.x.ticks.color = t.muted;
  options.scales.x.grid.color = t.grid;
  if (options.scales.x.border) {
    options.scales.x.border.color = t.border;
  }

  options.scales.y.ticks.color = t.muted;
  options.scales.y.grid.color = t.grid;
  if (options.scales.y.border) {
    options.scales.y.border.color = t.border;
  }

  const tt = options.plugins.tooltip;
  tt.backgroundColor = t.surface;
  tt.titleColor = t.text;
  tt.bodyColor = t.text;
  tt.borderColor = t.border;

  const forecastDs = chart.data.datasets[1];
  if (forecastDs) {
    forecastDs.borderColor = t.muted;
    forecastDs.pointHoverBackgroundColor = t.muted;
  }

  chart.update("none");
}

function disconnectThemeWatcher() {
  if (themeObserver) {
    themeObserver.disconnect();
    themeObserver = null;
  }
}

function connectThemeWatcher() {
  disconnectThemeWatcher();
  const el = document.documentElement;
  themeObserver = new MutationObserver(() => {
    applyChartTheme(forecastChart);
  });
  themeObserver.observe(el, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

/**
 * @param {object} data
 * @param {MonthlyLeadRow[]} data.monthlyLeads
 */
export function renderForecastChart(data) {
  disconnectThemeWatcher();

  if (typeof Chart === "undefined") {
    console.warn("Chart.js is not loaded; forecast chart skipped.");
    return;
  }

  const canvas = document.getElementById("forecast-chart");
  if (!canvas || !data?.monthlyLeads?.length) return;

  const rows = data.monthlyLeads;
  const { labels, actual: leads, forecast: forecasts } =
    buildChartDatasets(rows);

  const peakMonth = getPeakMonth(rows);
  const avg = getAverageLeads(rows);

  const peakEl = document.getElementById("forecast-peak-month");
  const avgEl = document.getElementById("forecast-avg-leads");
  if (peakEl) {
    peakEl.textContent = peakMonth;
  }
  if (avgEl) {
    avgEl.textContent = formatTick(avg);
  }

  const t = readChartTheme();
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (forecastChart) {
    forecastChart.destroy();
    forecastChart = null;
  }

  forecastChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Actual Leads",
          data: leads,
          borderColor: ACTUAL_COLOR,
          backgroundColor: ACTUAL_FILL,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: ACTUAL_COLOR,
          pointHoverBorderColor: "#ffffff",
          pointHoverBorderWidth: 2,
          borderWidth: 2,
        },
        {
          label: "Forecast",
          data: forecasts,
          borderColor: t.muted,
          backgroundColor: "transparent",
          borderDash: [6, 4],
          fill: false,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: t.muted,
          pointHoverBorderColor: "#ffffff",
          pointHoverBorderWidth: 2,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: {
          position: "top",
          align: "start",
          labels: {
            color: t.text,
            usePointStyle: true,
            padding: 16,
            font: { size: 12, weight: "500" },
          },
        },
        tooltip: {
          backgroundColor: t.surface,
          titleColor: t.text,
          bodyColor: t.text,
          borderColor: t.border,
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          callbacks: {
            title(items) {
              return items[0]?.label ?? "";
            },
            label(ctx) {
              const label = ctx.dataset.label ?? "";
              const v = ctx.parsed.y;
              if (v == null) return label;
              return `${label}: ${formatTick(v)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            color: t.grid,
            drawTicks: true,
          },
          ticks: {
            color: t.muted,
            maxRotation: 0,
          },
          border: {
            color: t.border,
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: t.grid,
          },
          ticks: {
            color: t.muted,
            callback: (value) => formatTick(value),
          },
          border: {
            color: t.border,
          },
        },
      },
    },
  });

  connectThemeWatcher();
}
