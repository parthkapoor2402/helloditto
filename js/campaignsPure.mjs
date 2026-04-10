/** @typedef {{ name: string, channel: string, spend: number, leads: number, ctr: number|null, cpl: number, roas: number, status: string }} CampaignRow */

export const CAMPAIGN_COLUMNS = [
  { key: "name", label: "Campaign Name" },
  { key: "channel", label: "Channel" },
  { key: "spend", label: "Spend" },
  { key: "leads", label: "Leads" },
  { key: "ctr", label: "CTR" },
  { key: "cpl", label: "CPL" },
  { key: "roas", label: "ROAS" },
  { key: "status", label: "Status" },
];

function formatInr(n) {
  const v = Math.round(Number(n) || 0);
  return `₹${new Intl.NumberFormat("en-IN").format(v)}`;
}

function formatLeads(n) {
  return new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0));
}

function escapeCsvField(val) {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function getSortValue(row, key) {
  const v = row[key];
  if (key === "ctr") {
    if (v == null || Number.isNaN(Number(v))) return Number.NEGATIVE_INFINITY;
    return Number(v);
  }
  if (key === "name" || key === "channel" || key === "status") {
    return String(v ?? "").toLowerCase();
  }
  return Number(v);
}

/**
 * @param {CampaignRow[]} campaigns
 * @param {string} field
 * @param {"asc"|"desc"} direction
 * @returns {CampaignRow[]}
 */
export function sortCampaigns(campaigns, field, direction) {
  if (!Array.isArray(campaigns)) return [];
  const m = direction === "desc" ? -1 : 1;
  return [...campaigns].sort((a, b) => {
    const va = getSortValue(a, field);
    const vb = getSortValue(b, field);
    if (va < vb) return -1 * m;
    if (va > vb) return 1 * m;
    return 0;
  });
}

/**
 * @param {CampaignRow[]|null|undefined} campaigns
 * @param {string} status Use "All" (or "all") for no filter.
 * @returns {CampaignRow[]}
 */
export function filterCampaignsByStatus(campaigns, status) {
  if (!Array.isArray(campaigns) || campaigns.length === 0) return [];
  if (status === "All" || String(status).toLowerCase() === "all") {
    return [...campaigns];
  }
  return campaigns.filter((c) => c.status === status);
}

/**
 * @param {CampaignRow[]|null|undefined} campaigns
 * @returns {string}
 */
export function generateCSVContent(campaigns) {
  const rows = Array.isArray(campaigns) ? campaigns : [];
  const header = CAMPAIGN_COLUMNS.map((c) =>
    escapeCsvField(c.label),
  ).join(",");
  const lines = [header];
  for (const row of rows) {
    const cells = CAMPAIGN_COLUMNS.map((col) => {
      switch (col.key) {
        case "name":
          return escapeCsvField(row.name);
        case "channel":
          return escapeCsvField(row.channel);
        case "spend":
          return escapeCsvField(formatInr(row.spend));
        case "leads":
          return escapeCsvField(formatLeads(row.leads));
        case "ctr":
          return escapeCsvField(
            row.ctr == null ? "—" : `${Number(row.ctr).toFixed(1)}%`,
          );
        case "cpl":
          return escapeCsvField(formatInr(row.cpl));
        case "roas":
          return escapeCsvField(`${Number(row.roas).toFixed(1)}x`);
        case "status":
          return escapeCsvField(row.status);
        default:
          return "";
      }
    });
    lines.push(cells.join(","));
  }
  return lines.join("\r\n");
}

/**
 * @param {number} roas
 * @returns {"high"|"medium"|"low"}
 */
export function getRoasClass(roas) {
  const r = Number(roas);
  if (!Number.isFinite(r)) return "low";
  if (r > 3) return "high";
  if (r >= 1.5) return "medium";
  return "low";
}
