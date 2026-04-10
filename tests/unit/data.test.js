import { DASHBOARD_DATA } from "./mockData.js";

describe("DASHBOARD_DATA (mockData.js / parity with js/data.js)", () => {
  it("defines kpis with required numeric fields", () => {
    const { kpis } = DASHBOARD_DATA;
    expect(kpis).toMatchObject({
      totalLeads: 12480,
      conversionRate: 4.7,
      cpl: 45,
      revenue: 4268160,
      leadsGrowth: 12.3,
      conversionGrowth: 0.8,
      cplChange: -5.2,
      revenueGrowth: 18.1,
    });
  });

  it("has 12 monthly lead rows", () => {
    expect(DASHBOARD_DATA.monthlyLeads).toHaveLength(12);
    expect(DASHBOARD_DATA.monthlyLeads[0]).toMatchObject({
      month: expect.any(String),
      leads: expect.any(Number),
      forecast: expect.any(Number),
    });
  });

  it("budget percentages sum to 100", () => {
    const sum = DASHBOARD_DATA.budgetAllocation.reduce(
      (acc, row) => acc + row.percentage,
      0,
    );
    expect(sum).toBe(100);
  });

  it("has six campaigns with core fields", () => {
    expect(DASHBOARD_DATA.campaigns).toHaveLength(6);
    for (const c of DASHBOARD_DATA.campaigns) {
      expect(c).toMatchObject({
        name: expect.any(String),
        channel: expect.any(String),
        spend: expect.any(Number),
        leads: expect.any(Number),
        cpl: expect.any(Number),
        roas: expect.any(Number),
        status: expect.any(String),
      });
    }
  });

  it("has 12 geo vs paid rows", () => {
    expect(DASHBOARD_DATA.geoVsPaid).toHaveLength(12);
    expect(DASHBOARD_DATA.geoVsPaid[0]).toMatchObject({
      month: expect.any(String),
      geoTraffic: expect.any(Number),
      paidTraffic: expect.any(Number),
      totalLeads: expect.any(Number),
    });
  });
});
