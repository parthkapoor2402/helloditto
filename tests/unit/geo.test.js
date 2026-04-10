import {
  calculateGEOShare,
  calculateYoYGrowth,
  getBestGEOMonth,
  getGEOStatus,
} from "../../js/geoPure.mjs";

describe("calculateGEOShare", () => {
  it("returns percentage of GEO in total traffic", () => {
    expect(calculateGEOShare(300, 1000)).toBe(30);
  });

  it("returns 0 when total traffic is 0", () => {
    expect(calculateGEOShare(300, 0)).toBe(0);
  });
});

describe("getGEOStatus", () => {
  it("returns strong when share is above 30%", () => {
    expect(getGEOStatus(35)).toBe("strong");
  });

  it("returns growing when share is between 15% and 30% inclusive", () => {
    expect(getGEOStatus(22)).toBe("growing");
  });

  it("returns attention when share is below 15%", () => {
    expect(getGEOStatus(10)).toBe("attention");
  });
});

describe("getBestGEOMonth", () => {
  it("returns the month name with the highest GEO traffic", () => {
    const rows = [
      { month: "Jan", geoTraffic: 10, paidTraffic: 0 },
      { month: "Mar", geoTraffic: 30, paidTraffic: 0 },
      { month: "Dec", geoTraffic: 50, paidTraffic: 0 },
    ];
    expect(getBestGEOMonth(rows)).toBe("Dec");
  });

  it("on a tie returns the first month with the max GEO traffic", () => {
    const rows = [
      { month: "Jan", geoTraffic: 100, paidTraffic: 0 },
      { month: "Feb", geoTraffic: 100, paidTraffic: 0 },
    ];
    expect(getBestGEOMonth(rows)).toBe("Jan");
  });
});

describe("calculateYoYGrowth", () => {
  it("returns positive percent when GEO grows from first to last month", () => {
    const rows = [
      { month: "Jan", geoTraffic: 100, paidTraffic: 0 },
      { month: "Dec", geoTraffic: 150, paidTraffic: 0 },
    ];
    expect(calculateYoYGrowth(rows)).toBe(50);
  });

  it("returns 0 when there is only one data point", () => {
    expect(
      calculateYoYGrowth([
        { month: "Jan", geoTraffic: 100, paidTraffic: 0 },
      ]),
    ).toBe(0);
  });
});
