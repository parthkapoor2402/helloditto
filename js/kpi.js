import {
  formatLeadCount,
  formatCPL,
  formatRevenue,
  getTrendClass,
  getTrendIcon,
} from "./kpiPure.mjs";

export { formatLeadCount, formatCPL, formatRevenue, getTrendClass, getTrendIcon };

function formatConversionPct(n) {
  const v = Number(n);
  if (Number.isNaN(v)) return "—";
  return `${v.toFixed(1)}%`;
}

function trendToneFromClass(cls) {
  if (cls === "positive") return "good";
  if (cls === "negative") return "bad";
  return "neutral";
}

function trendMeta(changePct, options) {
  const { invert } = options;
  if (changePct === 0) {
    const cls = getTrendClass(0, invert);
    return {
      tone: trendToneFromClass(cls),
      label: "0.0%",
      ariaDetail: "No change vs last month",
    };
  }
  const cls = getTrendClass(changePct, invert);
  const icon = getTrendIcon(changePct, invert);
  const abs = Math.abs(changePct);
  const good = cls === "positive";
  return {
    tone: good ? "good" : "bad",
    label: `${icon} ${abs.toFixed(1)}%`,
    ariaDetail: `${good ? "Favorable" : "Unfavorable"} change vs last month: ${changePct > 0 ? "+" : ""}${changePct.toFixed(1)} percent`,
  };
}

const ICONS = {
  leads: `<svg class="kpi-card__icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  conversion: `<svg class="kpi-card__icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 12l4-4 4 4 6-6"/><path d="M21 16V9"/></svg>`,
  cpl: `<svg class="kpi-card__icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v12"/><path d="M8 14h8"/><path d="M9 10h6"/></svg>`,
  revenue: `<svg class="kpi-card__icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
};

/**
 * @param {object} data
 * @param {object} data.kpis
 */
export function renderKPICards(data) {
  const grid = document.getElementById("kpi-grid");
  if (!grid || !data?.kpis) return;

  const k = data.kpis;

  const cards = [
    {
      label: "Total Leads",
      value: formatLeadCount(k.totalLeads),
      change: k.leadsGrowth,
      invert: false,
      icon: ICONS.leads,
    },
    {
      label: "Conversion Rate",
      value: formatConversionPct(k.conversionRate),
      change: k.conversionGrowth,
      invert: false,
      icon: ICONS.conversion,
    },
    {
      label: "CPL",
      value: formatCPL(k.cpl),
      change: k.cplChange,
      invert: true,
      icon: ICONS.cpl,
    },
    {
      label: "Revenue",
      value: formatRevenue(k.revenue),
      change: k.revenueGrowth,
      invert: false,
      icon: ICONS.revenue,
    },
  ];

  grid.replaceChildren();

  for (const card of cards) {
    const meta = trendMeta(card.change, { invert: card.invert });
    const article = document.createElement("article");
    article.className = "kpi-card";
    article.setAttribute("role", "region");
    article.setAttribute("aria-label", card.label);

    const head = document.createElement("div");
    head.className = "kpi-card__head";

    const iconWrap = document.createElement("div");
    iconWrap.className = "kpi-card__icon";
    iconWrap.innerHTML = card.icon;

    const labelEl = document.createElement("p");
    labelEl.className = "kpi-card__label";
    labelEl.textContent = card.label;

    head.append(iconWrap, labelEl);

    const valueEl = document.createElement("p");
    valueEl.className = "kpi-card__value";
    valueEl.textContent = card.value;

    const foot = document.createElement("div");
    foot.className = "kpi-card__foot";

    const badge = document.createElement("span");
    const tone = meta.tone ?? "bad";
    badge.className = `kpi-card__trend kpi-card__trend--${tone}`;
    badge.textContent = meta.label;
    badge.setAttribute("aria-label", meta.ariaDetail);

    const hint = document.createElement("span");
    hint.className = "kpi-card__hint";
    hint.textContent = "vs last month";

    foot.append(badge, hint);

    article.append(head, valueEl, foot);
    grid.appendChild(article);
  }
}
