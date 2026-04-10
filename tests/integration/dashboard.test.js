/**
 * Integration: DASHBOARD_DATA flows through pure modules coherently (jsdom env).
 * @jest-environment jsdom
 */

import { DASHBOARD_DATA } from "../../js/data.js";
import {
  calculateTotalBudget,
  validateAllocationSums100,
} from "../../js/budgetPure.mjs";
import { buildChartDatasets, getPeakMonth } from "../../js/forecastPure.mjs";
import {
  filterCampaignsByStatus,
  sortCampaigns,
} from "../../js/campaignsPure.mjs";
import { calculateGEOShare } from "../../js/geoPure.mjs";
import {
  formatLeadCount,
  formatCPL,
  formatRevenue,
} from "../../js/kpiPure.mjs";
import {
  formatCompact,
  formatCpl,
  formatCurrency,
  formatPercent,
} from "../../js/formatters.js";

const REQUIRED_CAMPAIGN_FIELDS = ["name", "ctr", "cpl", "roas"];
const REQUIRED_GEO_FIELDS = [
  "month",
  "geoTraffic",
  "paidTraffic",
  "totalLeads",
];

describe("Data integrity (DASHBOARD_DATA)", () => {
  it("monthlyLeads has exactly 12 entries", () => {
    expect(DASHBOARD_DATA.monthlyLeads).toHaveLength(12);
  });

  it("budgetAllocation percentages sum to 100", () => {
    expect(validateAllocationSums100(DASHBOARD_DATA.budgetAllocation)).toBe(
      true,
    );
    const sum = DASHBOARD_DATA.budgetAllocation.reduce(
      (acc, r) => acc + Number(r.percentage ?? 0),
      0,
    );
    expect(sum).toBe(100);
  });

  it("every campaign has required fields name, ctr, cpl, roas", () => {
    for (const c of DASHBOARD_DATA.campaigns) {
      for (const key of REQUIRED_CAMPAIGN_FIELDS) {
        expect(c).toHaveProperty(key);
      }
    }
  });

  it("geoVsPaid has 12 rows with all required fields", () => {
    expect(DASHBOARD_DATA.geoVsPaid).toHaveLength(12);
    for (const row of DASHBOARD_DATA.geoVsPaid) {
      for (const key of REQUIRED_GEO_FIELDS) {
        expect(row).toHaveProperty(key);
      }
    }
  });
});

describe("Cross-module consistency", () => {
  it("total budget from budgetAllocation matches sum of campaign spend", () => {
    const totalBudget = calculateTotalBudget(DASHBOARD_DATA.budgetAllocation);
    const spendSum = DASHBOARD_DATA.campaigns.reduce(
      (s, c) => s + Number(c.spend ?? 0),
      0,
    );
    expect(totalBudget).toBe(spendSum);
  });

  it("KPI CPL is within a reasonable range of portfolio CPL from campaigns", () => {
    const totalSpend = DASHBOARD_DATA.campaigns.reduce(
      (s, c) => s + Number(c.spend ?? 0),
      0,
    );
    const totalLeads = DASHBOARD_DATA.campaigns.reduce(
      (s, c) => s + Number(c.leads ?? 0),
      0,
    );
    const portfolioCpl = Math.round(totalSpend / totalLeads);
    const meanCampaignCpl =
      DASHBOARD_DATA.campaigns.reduce((s, c) => s + Number(c.cpl ?? 0), 0) /
      DASHBOARD_DATA.campaigns.length;
    const kpi = DASHBOARD_DATA.kpis.cpl;
    expect(Math.abs(kpi - portfolioCpl)).toBeLessThanOrEqual(2);
    expect(Math.abs(kpi - meanCampaignCpl)).toBeLessThan(50);
  });

  it("peak month from forecast helpers matches month with highest leads", () => {
    const rows = DASHBOARD_DATA.monthlyLeads;
    const peak = getPeakMonth(rows);
    const maxLeads = Math.max(...rows.map((r) => Number(r.leads ?? 0)));
    const monthsAtMax = rows
      .filter((r) => Number(r.leads ?? 0) === maxLeads)
      .map((r) => r.month);
    expect(monthsAtMax).toContain(peak);
  });
});

describe("Calculation chain", () => {
  it("buildChartDatasets output series lengths match monthlyLeads length", () => {
    const rows = DASHBOARD_DATA.monthlyLeads;
    const { labels, actual, forecast } = buildChartDatasets(rows);
    const n = rows.length;
    expect(labels).toHaveLength(n);
    expect(actual).toHaveLength(n);
    expect(forecast).toHaveLength(n);
  });

  it("filtering campaigns by Active, Paused, and Ended counts every campaign once", () => {
    const all = DASHBOARD_DATA.campaigns;
    const n =
      filterCampaignsByStatus(all, "Active").length +
      filterCampaignsByStatus(all, "Paused").length +
      filterCampaignsByStatus(all, "Ended").length;
    expect(n).toBe(all.length);
  });

  it("each month GEO + Paid stack is consistent with share math and aligns with monthlyLeads", () => {
    const { monthlyLeads, geoVsPaid } = DASHBOARD_DATA;
    expect(geoVsPaid.length).toBe(monthlyLeads.length);
    geoVsPaid.forEach((row, i) => {
      expect(row.month).toBe(monthlyLeads[i].month);
      const geo = Number(row.geoTraffic);
      const paid = Number(row.paidTraffic);
      const stack = geo + paid;
      expect(stack).toBeGreaterThan(0);
      const geoShare = calculateGEOShare(geo, stack);
      const paidShare = calculateGEOShare(paid, stack);
      expect(geoShare + paidShare).toBeCloseTo(100, 5);
      expect(Number(row.totalLeads)).toBeGreaterThan(0);
    });
  });
});

describe("Edge cases (formatters & sort)", () => {
  it("KPI and shared formatters do not throw on undefined input", () => {
    expect(() => formatLeadCount(undefined)).not.toThrow();
    expect(() => formatCPL(undefined)).not.toThrow();
    expect(() => formatRevenue(undefined)).not.toThrow();
    expect(() => formatCurrency(undefined)).not.toThrow();
    expect(() => formatPercent(undefined)).not.toThrow();
    expect(() => formatCompact(undefined)).not.toThrow();
    expect(() => formatCpl(undefined)).not.toThrow();
  });

  it("sortCampaigns does not mutate the original campaigns array", () => {
    const original = DASHBOARD_DATA.campaigns;
    const snapshot = original.map((c) => ({ ...c }));
    sortCampaigns(original, "name", "asc");
    expect(original).toEqual(snapshot);
  });
});
