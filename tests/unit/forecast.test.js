import {
  buildChartDatasets,
  getAverageLeads,
  getLeadGrowthRate,
  getPeakMonth,
} from "../../js/forecastPure.mjs";

describe("forecast data transforms (forecastPure.mjs)", () => {
  describe("getPeakMonth", () => {
    it("returns the month with the highest leads", () => {
      expect(
        getPeakMonth([
          { month: "Jan", leads: 100 },
          { month: "Feb", leads: 250 },
        ]),
      ).toBe("Feb");
    });

    it("returns N/A for an empty array", () => {
      expect(getPeakMonth([])).toBe("N/A");
    });
  });

  describe("getAverageLeads", () => {
    it("returns rounded average of leads", () => {
      expect(
        getAverageLeads([{ leads: 100 }, { leads: 200 }, { leads: 300 }]),
      ).toBe(200);
    });

    it("returns 0 for an empty array", () => {
      expect(getAverageLeads([])).toBe(0);
    });
  });

  describe("getLeadGrowthRate", () => {
    it("returns percent change from first to last month", () => {
      expect(
        getLeadGrowthRate([
          { month: "Jan", leads: 100, forecast: 0 },
          { month: "Feb", leads: 120, forecast: 0 },
        ]),
      ).toBe(20);
    });

    it("returns negative growth when last month is below first", () => {
      expect(
        getLeadGrowthRate([
          { month: "Jan", leads: 100, forecast: 0 },
          { month: "Feb", leads: 80, forecast: 0 },
        ]),
      ).toBe(-20);
    });
  });

  describe("buildChartDatasets", () => {
    const twelve = [
      { month: "Jan", leads: 920, forecast: 900 },
      { month: "Feb", leads: 880, forecast: 910 },
      { month: "Mar", leads: 1010, forecast: 980 },
      { month: "Apr", leads: 990, forecast: 1000 },
      { month: "May", leads: 1050, forecast: 1030 },
      { month: "Jun", leads: 1080, forecast: 1060 },
      { month: "Jul", leads: 1120, forecast: 1100 },
      { month: "Aug", leads: 1090, forecast: 1110 },
      { month: "Sep", leads: 1150, forecast: 1130 },
      { month: "Oct", leads: 1180, forecast: 1160 },
      { month: "Nov", leads: 1210, forecast: 1190 },
      { month: "Dec", leads: 1240, forecast: 1220 },
    ];

    it("produces labels with length 12 for twelve months", () => {
      const { labels, actual, forecast } = buildChartDatasets(twelve);
      expect(labels).toHaveLength(12);
      expect(actual).toHaveLength(12);
      expect(forecast).toHaveLength(12);
    });

    it("actual array matches input leads values", () => {
      const { actual } = buildChartDatasets(twelve);
      expect(actual).toEqual(twelve.map((r) => r.leads));
    });
  });
});
