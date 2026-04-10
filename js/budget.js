/** @typedef {{ channel: string, budget: number, percentage: number }} BudgetAllocRow */
/** @typedef {{ channel: string, budget: number, leadsGenerated: number, cpl: number }} BudgetPerfRow */

import {
  calculateTotalBudget,
  getTopChannel as getTopChannelName,
} from "./budgetPure.mjs";

export {
  calculateCPLByChannel,
  calculateTotalBudget,
  getTopChannel,
  validateAllocationSums100,
} from "./budgetPure.mjs";

const CHANNEL_COLORS = {
  "Google Ads": "#14b8a6",
  Meta: "#6366f1",
  SEO: "#f59e0b",
  Direct: "#ef4444",
};

const LAKH = 100_000;

let budgetChart = null;
let budgetThemeObserver = null;

function colorForChannel(name) {
  return CHANNEL_COLORS[name] ?? "#94a3b8";
}

function readBudgetTheme() {
  const s = getComputedStyle(document.documentElement);
  return {
    text: s.getPropertyValue("--color-text").trim() || "#0f172a",
    muted: s.getPropertyValue("--color-text-muted").trim() || "#64748b",
    border: s.getPropertyValue("--color-border").trim() || "#e2e8f0",
    surface: s.getPropertyValue("--color-surface").trim() || "#ffffff",
  };
}

function formatInr(amount) {
  const n = Math.round(Number(amount) || 0);
  return `₹${new Intl.NumberFormat("en-IN").format(n)}`;
}

function formatTotalBudgetLakhs(totalRupees) {
  const lakhs = Number(totalRupees) / LAKH;
  const rounded = Math.round(lakhs * 10) / 10;
  const str = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(rounded);
  return `₹${str}L`;
}

/**
 * @param {BudgetAllocRow[]} rows
 * @param {HTMLElement | null} container
 */
function renderBudgetLegend(rows, container) {
  if (!container) return;
  container.replaceChildren();
  for (const row of rows) {
    const el = document.createElement("div");
    el.className = "budget-legend__row";
    el.innerHTML = `
      <span class="budget-legend__dot" style="background-color:${colorForChannel(row.channel)}"></span>
      <span class="budget-legend__name"></span>
      <span class="budget-legend__pct"></span>
      <span class="budget-legend__amt"></span>
    `;
    el.querySelector(".budget-legend__name").textContent = row.channel;
    el.querySelector(".budget-legend__pct").textContent = `${row.percentage}%`;
    el.querySelector(".budget-legend__amt").textContent = formatInr(row.budget);
    container.appendChild(el);
  }
}

/**
 * @param {BudgetPerfRow[]} rows
 * @param {HTMLTableSectionElement | null} tbody
 */
function renderBudgetTable(rows, tbody) {
  if (!tbody) return;
  tbody.replaceChildren();
  for (const row of rows) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td></td>
      <td></td>
      <td></td>
      <td></td>
    `;
    const cells = tr.querySelectorAll("td");
    cells[0].textContent = row.channel;
    cells[1].textContent = formatInr(row.budget);
    cells[2].textContent = new Intl.NumberFormat("en-US").format(
      row.leadsGenerated,
    );
    cells[3].textContent = formatInr(row.cpl);
    tbody.appendChild(tr);
  }
}

function disconnectBudgetThemeWatcher() {
  if (budgetThemeObserver) {
    budgetThemeObserver.disconnect();
    budgetThemeObserver = null;
  }
}

function applyBudgetChartTheme(chart) {
  if (!chart?.options) return;
  const t = readBudgetTheme();
  const { options } = chart;
  options.plugins.tooltip.backgroundColor = t.surface;
  options.plugins.tooltip.titleColor = t.text;
  options.plugins.tooltip.bodyColor = t.text;
  options.plugins.tooltip.borderColor = t.border;
  const ds = chart.data.datasets[0];
  if (ds) {
    const n = ds.data.length;
    ds.borderColor = Array(n).fill(t.surface);
    ds.hoverBorderColor = Array(n).fill(t.surface);
  }
  chart.update("none");
}

function connectBudgetThemeWatcher() {
  disconnectBudgetThemeWatcher();
  budgetThemeObserver = new MutationObserver(() => {
    applyBudgetChartTheme(budgetChart);
  });
  budgetThemeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

function createCenterPlugin(getCenterText) {
  return {
    id: "budgetDonutCenter",
    afterDraw(chart) {
      const text = getCenterText();
      if (!text) return;
      const { ctx, chartArea } = chart;
      if (!chartArea || chartArea.width <= 0) return;
      const t = readBudgetTheme();
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;
      const family =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-body")
          .trim()
          .replace(/"/g, "") || "system-ui, sans-serif";

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 16px ${family}`;
      ctx.fillStyle = t.text;
      ctx.fillText(text, cx, cy);
      ctx.restore();
    },
  };
}

/**
 * @param {object} data
 * @param {BudgetAllocRow[]} data.budgetAllocation
 * @param {BudgetPerfRow[]} [data.budgetPerformance]
 */
export function renderBudgetChart(data) {
  disconnectBudgetThemeWatcher();

  if (typeof Chart === "undefined") {
    console.warn("Chart.js is not loaded; budget chart skipped.");
    return;
  }

  const canvas = document.getElementById("budget-chart");
  const legendEl = document.getElementById("budget-legend");
  const summaryEl = document.getElementById("budget-summary");
  const tbody = document.getElementById("budget-table-body");

  const allocation = data?.budgetAllocation;
  if (!canvas || !allocation?.length) return;

  const theme = readBudgetTheme();
  const labels = allocation.map((r) => r.channel);
  const values = allocation.map((r) => r.budget);
  const total = calculateTotalBudget(allocation);
  const colors = allocation.map((r) => colorForChannel(r.channel));
  const centerText = formatTotalBudgetLakhs(total);

  const topName = getTopChannelName(allocation);
  const topRow =
    topName != null
      ? allocation.find((r) => r.channel === topName)
      : null;
  if (summaryEl && topRow) {
    summaryEl.innerHTML = `Top channel: <strong>${topRow.channel}</strong> (${topRow.percentage}%)`;
  }

  renderBudgetLegend(allocation, legendEl);
  renderBudgetTable(data.budgetPerformance ?? [], tbody);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (budgetChart) {
    budgetChart.destroy();
    budgetChart = null;
  }

  const centerPlugin = createCenterPlugin(() => centerText);

  budgetChart = new Chart(ctx, {
    type: "doughnut",
    plugins: [centerPlugin],
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          borderColor: Array(values.length).fill(theme.surface),
          borderWidth: 2,
          hoverBorderColor: Array(values.length).fill(theme.surface),
          hoverOffset: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "66%",
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: theme.surface,
          titleColor: theme.text,
          bodyColor: theme.text,
          borderColor: theme.border,
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          callbacks: {
            title(items) {
              return items[0]?.label ?? "";
            },
            label(ctx) {
              const value = Number(ctx.raw) || 0;
              const pct =
                total > 0 ? ((value / total) * 100).toFixed(0) : "0";
              return `Budget: ${formatInr(value)} · ${pct}% of total`;
            },
          },
        },
      },
    },
  });

  connectBudgetThemeWatcher();
}
