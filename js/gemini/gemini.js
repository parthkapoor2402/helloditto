import { calculateGEOShare } from "../geoPure.mjs";

const GEMINI_MODEL_PATH =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

/**
 * @param {object} dashboardData Same shape as `DASHBOARD_DATA` from `data.js`.
 */
export function buildInsightPrompt(dashboardData) {
  const k = dashboardData?.kpis ?? {};
  const campaigns = [...(dashboardData?.campaigns ?? [])].sort(
    (a, b) => Number(b.roas) - Number(a.roas),
  );
  const top = campaigns.slice(0, 3);
  const bottom = campaigns.slice(-3);
  const geoRows = dashboardData?.geoVsPaid ?? [];
  const lastGeo = geoRows[geoRows.length - 1];
  let geoSharePct = 0;
  let geoMonth = "N/A";
  if (lastGeo) {
    const g = Number(lastGeo.geoTraffic) || 0;
    const p = Number(lastGeo.paidTraffic) || 0;
    geoSharePct = Math.round(calculateGEOShare(g, g + p) * 10) / 10;
    geoMonth = String(lastGeo.month ?? "");
  }

  const fmtNum = (n) =>
    new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0));
  const topLines = top
    .map(
      (c, i) =>
        `${i + 1}. ${c.name} — ROAS ${c.roas}, CPL ₹${c.cpl}, channel ${c.channel}`,
    )
    .join("\n");
  const bottomLines = bottom
    .map(
      (c, i) =>
        `${i + 1}. ${c.name} — ROAS ${c.roas}, CPL ₹${c.cpl}, channel ${c.channel}`,
    )
    .join("\n");

  return `You are an expert insurance marketing analyst. Use ONLY the data below.

## Current KPIs
- Total leads: ${fmtNum(k.totalLeads)}
- CPL (cost per lead): ₹${fmtNum(k.cpl)}
- Conversion rate: ${k.conversionRate}%
- Revenue: ₹${fmtNum(k.revenue)}

## Top performing campaigns (by ROAS)
${topLines || "None"}

## Bottom performing campaigns (by ROAS)
${bottomLines || "None"}

## GEO share (latest month: ${geoMonth})
- GEO traffic as % of GEO+Paid stack: ${geoSharePct}%

Give exactly 3 specific, actionable recommendations to improve insurance lead generation (channels, creative, GEO/paid mix, CPL, or conversion).

Output in EXACTLY this format (one block per line, use the pipe character as separator):
INSIGHT 1: [short title] | [exactly two sentences]
INSIGHT 2: [short title] | [exactly two sentences]
INSIGHT 3: [short title] | [exactly two sentences]

Do not add markdown, bullets, or extra sections outside these three lines.`;
}

/**
 * @param {string} raw
 * @returns {{ title: string, recommendation: string }[]}
 */
export function parseGeminiInsightFormat(raw) {
  const t = String(raw ?? "").replace(/\r\n/g, "\n");
  const rx =
    /INSIGHT\s*([123])\s*:\s*([^\|\n]+?)\s*\|\s*([\s\S]*?)(?=\n\s*INSIGHT\s*[123]\s*:|$)/gi;
  const found = [];
  let m;
  while ((m = rx.exec(t)) !== null) {
    found.push({
      n: Number(m[1]),
      title: m[2].trim(),
      recommendation: m[3].trim().replace(/\n{3,}/g, "\n\n"),
    });
  }
  found.sort((a, b) => a.n - b.n);
  return found.map(({ title, recommendation }) => ({ title, recommendation }));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * One generateContent request (no retries, no loading UI).
 * @param {string} apiKey
 * @param {string} prompt
 * @returns {Promise<{ ok: true, text: string } | { ok: false, code: string, message: string }>}
 */
async function fetchGeminiOnce(apiKey, prompt) {
  const key = String(apiKey ?? "").trim();
  if (!key) {
    return {
      ok: false,
      code: "missing_key",
      message: "Enter your Gemini API key.",
    };
  }

  const url = `${GEMINI_MODEL_PATH}?key=${encodeURIComponent(key)}`;

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 768,
          temperature: 0.6,
        },
      }),
    });
  } catch {
    return {
      ok: false,
      code: "network",
      message: "Network error. Check your connection.",
    };
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const apiMsg =
      typeof data?.error?.message === "string"
        ? data.error.message
        : res.statusText || "Request failed";
    const statusName =
      typeof data?.error?.status === "string" ? data.error.status : "";

    if (res.status === 400 || res.status === 401 || res.status === 403) {
      return {
        ok: false,
        code: "auth",
        message: "Check your API key and try again.",
      };
    }

    if (
      res.status === 429 ||
      statusName === "RESOURCE_EXHAUSTED" ||
      /quota|rate|limit|exhausted/i.test(apiMsg)
    ) {
      const short =
        apiMsg.length > 160 ? `${apiMsg.slice(0, 157)}…` : apiMsg;
      const suffix = short ? ` Details: ${short}` : "";
      return {
        ok: false,
        code: "rate",
        message:
          `Free-tier Gemini allows only a few requests per minute.${suffix} Wait 1–2 minutes, avoid double-clicking Generate, then try again. You can also check quotas in Google AI Studio.`,
      };
    }

    return { ok: false, code: "api", message: apiMsg };
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (text == null || String(text).trim() === "") {
    return {
      ok: false,
      code: "empty",
      message: "No response from Gemini. Try again.",
    };
  }

  return { ok: true, text: String(text) };
}

/**
 * Calls Gemini with short backoff retries on rate / quota errors (HTTP 429).
 * @param {string} apiKey
 * @param {string} prompt
 * @param {{ onLoading?: (loading: boolean) => void }} [options]
 * @returns {Promise<{ ok: true, text: string } | { ok: false, code: string, message: string }>}
 */
export async function fetchGeminiInsights(apiKey, prompt, options = {}) {
  const { onLoading } = options;
  const key = String(apiKey ?? "").trim();
  if (!key) {
    return {
      ok: false,
      code: "missing_key",
      message: "Enter your Gemini API key.",
    };
  }

  onLoading?.(true);
  try {
    /** @type {{ ok: true, text: string } | { ok: false, code: string, message: string }} */
    let last = {
      ok: false,
      code: "rate",
      message: "Rate limit reached.",
    };

    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) {
        await delay(attempt === 1 ? 6000 : 14000);
      }
      last = await fetchGeminiOnce(key, prompt);
      if (last.ok) return last;
      if (last.code !== "rate") return last;
    }

    return last;
  } finally {
    onLoading?.(false);
  }
}

const ICONS = ["✦", "◇", "◆"];

function getElements() {
  return {
    section: document.getElementById("ai-insights-section"),
    keyInput: document.getElementById("gemini-api-key"),
    generateBtn: document.getElementById("gemini-generate-btn"),
    skeleton: document.getElementById("gemini-insights-skeleton"),
    errorEl: document.getElementById("gemini-insights-error"),
    cardsRoot: document.getElementById("gemini-insights-cards"),
    headerBtn: document.getElementById("ai-insights-btn"),
  };
}

/**
 * @param {{ status?: "idle"|"loading"|"error"|"success", message?: string, items?: { title: string, recommendation: string }[] }} insights
 */
export function renderInsightsPanel(insights = {}) {
  const mode = insights.status ?? "idle";
  const { skeleton, errorEl, cardsRoot } = getElements();
  if (!skeleton || !errorEl || !cardsRoot) return;

  skeleton.hidden = mode !== "loading";
  skeleton.setAttribute("aria-busy", mode === "loading" ? "true" : "false");

  const showError = mode === "error";
  errorEl.hidden = !showError;
  if (showError) {
    errorEl.textContent = insights.message ?? "Something went wrong.";
  }

  const showCards = mode === "success" && (insights.items?.length ?? 0) > 0;
  cardsRoot.hidden = !showCards;
  cardsRoot.innerHTML = "";

  if (mode === "idle") {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }

  if (!showCards) return;

  const items = insights.items ?? [];
  items.slice(0, 3).forEach((item, i) => {
    const card = document.createElement("article");
    card.className = "ai-insight-card";
    card.setAttribute("role", "listitem");

    const icon = document.createElement("div");
    icon.className = "ai-insight-card__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = ICONS[i] ?? "•";

    const body = document.createElement("div");
    body.className = "ai-insight-card__body";

    const title = document.createElement("h3");
    title.className = "ai-insight-card__title";
    title.textContent = item.title;

    const rec = document.createElement("p");
    rec.className = "ai-insight-card__text";
    rec.textContent = item.recommendation;

    body.append(title, rec);
    card.append(icon, body);
    cardsRoot.appendChild(card);
  });
}

/**
 * @param {object} dashboardData Same shape as `DASHBOARD_DATA` from `data.js`.
 */
export function initGeminiInsightsPanel(dashboardData) {
  const { section, keyInput, generateBtn, headerBtn } = getElements();

  if (headerBtn && section) {
    headerBtn.addEventListener("click", () => {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof section.focus === "function") section.focus();
    });
  }

  if (!generateBtn || !keyInput) return;

  keyInput.setAttribute("autocomplete", "off");

  generateBtn.addEventListener("click", async () => {
    if (generateBtn.disabled) return;

    const apiKey = keyInput.value;
    if (!String(apiKey).trim()) {
      renderInsightsPanel({
        status: "error",
        message: "Check your API key and try again.",
      });
      return;
    }

    generateBtn.disabled = true;
    const prevLabel = generateBtn.textContent;
    generateBtn.textContent = "Generating…";

    try {
      const prompt = buildInsightPrompt(dashboardData);
      const result = await fetchGeminiInsights(apiKey, prompt, {
        onLoading: (loading) => {
          if (loading) renderInsightsPanel({ status: "loading" });
        },
      });

      if (!result.ok) {
        let msg = result.message;
        if (result.code === "auth" || result.code === "missing_key") {
          msg = "Check your API key and try again.";
        }
        renderInsightsPanel({ status: "error", message: msg });
        return;
      }

      const items = parseGeminiInsightFormat(result.text);
      if (items.length === 0) {
        renderInsightsPanel({
          status: "error",
          message:
            "Could not read the response. Try again or shorten the dashboard data.",
        });
        return;
      }

      renderInsightsPanel({ status: "success", items });
    } finally {
      generateBtn.disabled = false;
      generateBtn.textContent = prevLabel;
    }
  });
}
