/** App-wide constants (expand in later phases). */
export const CHART_COLORS = {
  teal: "#14b8a6",
  navy: "#0f172a",
};

export const CHANNEL_LABELS = {
  google_ads: "Google Ads",
  meta: "Meta",
  seo: "SEO",
  direct: "Direct",
};

export const FORECAST_MONTHS = 12;

export const BUDGET_SEGMENTS = ["google_ads", "meta", "seo", "direct"];

export const GEMINI_MODEL = "gemini-2.0-flash";

export function isInsightsEnabled() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("insights") === "0") return false;
    return true;
  } catch {
    return true;
  }
}
