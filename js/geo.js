/** @typedef {{ month: string, geoTraffic: number, paidTraffic: number, totalLeads: number }} GeoPaidRow */

import {
  calculateGEOShare,
  calculateYoYGrowth,
  getBestGEOMonth,
  getGEOStatus,
} from "./geoPure.mjs";

export {
  calculateGEOShare,
  calculateYoYGrowth,
  getBestGEOMonth,
  getGEOStatus,
} from "./geoPure.mjs";

const GEO_COLOR = "#14b8a6";
const PAID_COLOR = "#6366f1";

let geoChart = null;
let geoThemeObserver = null;

function formatTick(value) {
  return new Intl.NumberFormat("en-US").format(Math.round(Number(value)));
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
function applyGeoChartTheme(chart) {
  if (!chart?.options) return;
  const t = readChartTheme();
  const { options } = chart;
  options.plugins.legend.labels.color = t.text;
  options.scales.x.ticks.color = t.muted;
  options.scales.x.grid.color = t.grid;
  if (options.scales.x.border) options.scales.x.border.color = t.border;
  options.scales.y.ticks.color = t.muted;
  options.scales.y.grid.color = t.grid;
  if (options.scales.y.border) options.scales.y.border.color = t.border;
  const tt = options.plugins.tooltip;
  tt.backgroundColor = t.surface;
  tt.titleColor = t.text;
  tt.bodyColor = t.text;
  tt.borderColor = t.border;
  chart.update("none");
}

function disconnectGeoThemeWatcher() {
  if (geoThemeObserver) {
    geoThemeObserver.disconnect();
    geoThemeObserver = null;
  }
}

function connectGeoThemeWatcher() {
  disconnectGeoThemeWatcher();
  geoThemeObserver = new MutationObserver(() => {
    applyGeoChartTheme(geoChart);
  });
  geoThemeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

function trendLabelFromStatus(status) {
  if (status === "strong") return "🟢 Strong GEO presence";
  if (status === "growing") return "🟡 Growing";
  return "🔴 Needs attention";
}

/**
 * @param {GeoPaidRow[]} rows
 */
function computeInsights(rows) {
  if (!rows?.length) {
    return {
      shareLatest: 0,
      growthLabel: "—",
      bestMonth: "—",
      trendLabel: "—",
    };
  }

  const last = rows[rows.length - 1];
  const first = rows[0];
  const geoL = Number(last.geoTraffic) || 0;
  const paidL = Number(last.paidTraffic) || 0;
  const totalL = geoL + paidL;
  const shareLatest = calculateGEOShare(geoL, totalL);

  const geoJ = Number(first.geoTraffic) || 0;
  let growthLabel = "—";
  if (geoJ > 0) {
    const pct = calculateYoYGrowth(rows);
    const sign = pct >= 0 ? "+" : "";
    growthLabel = `${sign}${pct.toFixed(1)}%`;
  } else if (geoL > 0) {
    growthLabel = "+100%";
  }

  const bestMonth = getBestGEOMonth(rows) ?? "—";
  const trendLabel = trendLabelFromStatus(getGEOStatus(shareLatest));

  return {
    shareLatest,
    growthLabel,
    bestMonth,
    trendLabel,
  };
}

/**
 * @param {object} data
 * @param {GeoPaidRow[]} data.geoVsPaid
 */
export function renderGEOChart(data) {
  disconnectGeoThemeWatcher();

  if (typeof Chart === "undefined") {
    console.warn("Chart.js is not loaded; GEO chart skipped.");
    return;
  }

  const canvas = document.getElementById("geo-chart");
  const rows = data?.geoVsPaid;
  if (!canvas || !rows?.length) return;

  const labels = rows.map((r) => r.month);
  const geoData = rows.map((r) => Number(r.geoTraffic) || 0);
  const paidData = rows.map((r) => Number(r.paidTraffic) || 0);

  const insights = computeInsights(rows);

  const shareEl = document.getElementById("geo-share-latest");
  const growthEl = document.getElementById("geo-growth-yoy");
  const bestEl = document.getElementById("geo-best-month");
  const trendEl = document.getElementById("geo-trend");

  if (shareEl) {
    shareEl.textContent = `${insights.shareLatest.toFixed(1)}%`;
  }
  if (growthEl) {
    growthEl.textContent = insights.growthLabel;
    growthEl.setAttribute(
      "title",
      "Mock YoY proxy: percent change in GEO traffic from Jan to Dec in this dataset.",
    );
  }
  if (bestEl) {
    bestEl.textContent = insights.bestMonth;
  }
  if (trendEl) {
    trendEl.textContent = insights.trendLabel || "";
  }

  const t = readChartTheme();
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (geoChart) {
    geoChart.destroy();
    geoChart = null;
  }

  geoChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "GEO Traffic",
          data: geoData,
          backgroundColor: GEO_COLOR,
          borderColor: GEO_COLOR,
          borderWidth: 0,
        },
        {
          label: "Paid Traffic",
          data: paidData,
          backgroundColor: PAID_COLOR,
          borderColor: PAID_COLOR,
          borderWidth: 0,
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
            padding: 14,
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
          callbacks: {
            title(items) {
              return items[0]?.label ?? "";
            },
            label(ctx) {
              const v = ctx.parsed.y;
              return `${ctx.dataset.label}: ${formatTick(v)}`;
            },
            afterBody(items) {
              if (!items?.length) return [];
              const i = items[0].dataIndex;
              const g = geoData[i] ?? 0;
              const p = paidData[i] ?? 0;
              const sum = g + p;
              const share = sum > 0 ? ((g / sum) * 100).toFixed(1) : "0.0";
              return [`GEO share: ${share}%`];
            },
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: { color: t.grid },
          ticks: { color: t.muted, maxRotation: 0 },
          border: { color: t.border },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grid: { color: t.grid },
          ticks: {
            color: t.muted,
            callback: (value) => formatTick(value),
          },
          border: { color: t.border },
        },
      },
    },
  });

  connectGeoThemeWatcher();
}
