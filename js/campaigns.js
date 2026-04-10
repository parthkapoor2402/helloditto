/** @typedef {{ name: string, channel: string, spend: number, leads: number, ctr: number|null, cpl: number, roas: number, status: string }} CampaignRow */

import {
  CAMPAIGN_COLUMNS as COLUMNS,
  filterCampaignsByStatus,
  generateCSVContent,
  getRoasClass,
  sortCampaigns,
} from "./campaignsPure.mjs";

export {
  filterCampaignsByStatus,
  generateCSVContent,
  getRoasClass,
  sortCampaigns,
} from "./campaignsPure.mjs";

const CHANNEL_COLORS = {
  "Google Ads": "#14b8a6",
  Meta: "#6366f1",
  SEO: "#f59e0b",
  Direct: "#ef4444",
};

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "Active", label: "Active" },
  { id: "Paused", label: "Paused" },
  { id: "Ended", label: "Ended" },
];

/** @type {{ allRows: CampaignRow[], filter: string, sortKey: string|null, sortDir: 'asc'|'desc' } | null} */
let tableState = null;

function formatInr(n) {
  const v = Math.round(Number(n) || 0);
  return `₹${new Intl.NumberFormat("en-IN").format(v)}`;
}

function formatLeads(n) {
  return new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0));
}

function channelDotColor(channel) {
  return CHANNEL_COLORS[channel] ?? "#94a3b8";
}

function roasCssClass(roas) {
  const tier = getRoasClass(roas);
  if (tier === "high") return "campaigns-roas--high";
  if (tier === "medium") return "campaigns-roas--mid";
  return "campaigns-roas--low";
}

function statusBadgeClass(status) {
  const s = String(status);
  if (s === "Active") return "campaigns-badge campaigns-badge--active";
  if (s === "Paused") return "campaigns-badge campaigns-badge--paused";
  if (s === "Ended") return "campaigns-badge campaigns-badge--ended";
  return "campaigns-badge campaigns-badge--ended";
}

function renderThead() {
  const thead = document.getElementById("campaigns-thead");
  if (!thead || !tableState) return;
  const tr = document.createElement("tr");
  for (const col of COLUMNS) {
    const th = document.createElement("th");
    th.scope = "col";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "campaigns-sort-btn";
    btn.dataset.sortKey = col.key;
    const isActive = tableState.sortKey === col.key;
    if (isActive) btn.classList.add("campaigns-sort-btn--active");

    const label = document.createElement("span");
    label.textContent = col.label;

    const arrows = document.createElement("span");
    arrows.className = "campaigns-sort-btn__arrows";
    arrows.setAttribute("aria-hidden", "true");
    const up = document.createElement("span");
    up.textContent = "▲";
    const down = document.createElement("span");
    down.textContent = "▼";
    if (isActive && tableState.sortDir === "asc") {
      up.classList.add("campaigns-sort-btn__arrow--on");
    }
    if (isActive && tableState.sortDir === "desc") {
      down.classList.add("campaigns-sort-btn__arrow--on");
    }
    arrows.append(up, down);

    btn.append(label, arrows);
    th.appendChild(btn);
    tr.appendChild(th);
  }
  thead.replaceChildren(tr);
}

function renderFilterPills() {
  const wrap = document.getElementById("campaigns-filters");
  if (!wrap || !tableState) return;
  wrap.replaceChildren();
  for (const opt of FILTER_OPTIONS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "campaigns-filter";
    b.dataset.filter = opt.id;
    b.textContent = opt.label;
    if (tableState.filter === opt.id) {
      b.classList.add("campaigns-filter--active");
    }
    wrap.appendChild(b);
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatCellHtml(row, key) {
  switch (key) {
    case "name":
      return escapeHtml(row.name);
    case "channel": {
      const color = channelDotColor(row.channel);
      return `<span class="campaigns-channel"><span class="campaigns-channel__dot" style="background-color:${color}"></span>${escapeHtml(row.channel)}</span>`;
    }
    case "spend":
      return escapeHtml(formatInr(row.spend));
    case "leads":
      return escapeHtml(formatLeads(row.leads));
    case "ctr":
      return row.ctr == null
        ? "—"
        : escapeHtml(`${Number(row.ctr).toFixed(1)}%`);
    case "cpl":
      return escapeHtml(formatInr(row.cpl));
    case "roas": {
      const cls = roasCssClass(row.roas);
      return `<span class="${cls}">${escapeHtml(`${Number(row.roas).toFixed(1)}x`)}</span>`;
    }
    case "status": {
      const cls = statusBadgeClass(row.status);
      return `<span class="${cls}">${escapeHtml(row.status)}</span>`;
    }
    default:
      return "";
  }
}

function getVisibleRows() {
  if (!tableState) return [];
  const statusFilter =
    tableState.filter === "all" ? "All" : tableState.filter;
  const filtered = filterCampaignsByStatus(
    tableState.allRows,
    statusFilter,
  );
  if (!tableState.sortKey) return filtered;
  return sortCampaigns(
    filtered,
    tableState.sortKey,
    tableState.sortDir,
  );
}

function renderTbody() {
  const tbody = document.getElementById("campaigns-tbody");
  if (!tbody || !tableState) return;
  const rows = getVisibleRows();
  tbody.replaceChildren();
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = COLUMNS.length;
    td.className = "campaigns-empty";
    td.textContent = "No campaigns match this filter.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const tr = document.createElement("tr");
    for (const col of COLUMNS) {
      const td = document.createElement("td");
      td.innerHTML = formatCellHtml(row, col.key);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}

function fullRender() {
  renderFilterPills();
  renderThead();
  renderTbody();
}

function attachHandlersOnce() {
  const filters = document.getElementById("campaigns-filters");
  const thead = document.getElementById("campaigns-thead");
  const exportBtn = document.getElementById("campaigns-export-csv");

  filters?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const btn = t.closest("button[data-filter]");
    if (!btn || !tableState) return;
    const f = btn.getAttribute("data-filter");
    if (f) {
      tableState.filter = f;
      fullRender();
    }
  });

  thead?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const btn = t.closest("button[data-sort-key]");
    if (!btn || !tableState) return;
    const key = btn.getAttribute("data-sort-key");
    if (!key) return;
    if (tableState.sortKey === key) {
      tableState.sortDir = tableState.sortDir === "asc" ? "desc" : "asc";
    } else {
      tableState.sortKey = key;
      tableState.sortDir = "asc";
    }
    fullRender();
  });

  exportBtn?.addEventListener("click", () => {
    downloadCampaignsCsv();
  });
}

let handlersBound = false;

function downloadCampaignsCsv() {
  const rows = getVisibleRows();
  const csv = generateCSVContent(rows);
  const blob = new Blob([`\uFEFF${csv}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "campaign-performance.csv";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * @param {object} data
 * @param {CampaignRow[]} data.campaigns
 */
export function renderCampaignTable(data) {
  const rows = Array.isArray(data?.campaigns) ? data.campaigns : [];
  tableState = {
    allRows: rows.map((r) => ({ ...r })),
    filter: "all",
    sortKey: null,
    sortDir: "asc",
  };

  if (!handlersBound) {
    attachHandlersOnce();
    handlersBound = true;
  }

  fullRender();
}
