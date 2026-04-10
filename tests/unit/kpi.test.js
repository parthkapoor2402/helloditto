import {
  formatLeadCount,
  formatCPL,
  formatRevenue,
  getTrendClass,
  getTrendIcon,
} from "../../js/kpiPure.mjs";

describe("kpi.js pure functions (kpiPure.mjs)", () => {
  describe("formatLeadCount", () => {
    it("formats 12480 with grouping", () => {
      expect(formatLeadCount(12480)).toBe("12,480");
    });

    it("formats 0", () => {
      expect(formatLeadCount(0)).toBe("0");
    });

    it("formats one million with Western grouping", () => {
      expect(formatLeadCount(1000000)).toBe("1,000,000");
    });
  });

  describe("formatCPL", () => {
    it("formats CPL with rupee prefix", () => {
      expect(formatCPL(342)).toBe("₹342");
    });

    it("formats zero CPL", () => {
      expect(formatCPL(0)).toBe("₹0");
    });
  });

  describe("formatRevenue", () => {
    it("starts with rupee symbol", () => {
      expect(formatRevenue(4268160).startsWith("₹")).toBe(true);
    });

    it("uses lakh suffix", () => {
      expect(formatRevenue(4268160)).toContain("L");
    });

    it("matches expected sample shape", () => {
      expect(formatRevenue(4268160)).toBe("₹42.68L");
    });
  });

  describe("getTrendClass", () => {
    it("treats growth as positive class", () => {
      expect(getTrendClass(12.3)).toBe("positive");
    });

    it("treats decline as negative class", () => {
      expect(getTrendClass(-5.2)).toBe("negative");
    });

    it("treats zero as positive class", () => {
      expect(getTrendClass(0)).toBe("positive");
    });
  });

  describe("getTrendIcon", () => {
    it("uses down arrow for negative raw change", () => {
      expect(getTrendIcon(-5.2, true)).toBe("↓");
    });

    it("maps inverted CPL savings to positive class while keeping down icon", () => {
      expect(getTrendIcon(-5.2, true)).toBe("↓");
      expect(getTrendClass(-5.2, true)).toBe("positive");
    });

    it("uses up arrow for positive raw change", () => {
      expect(getTrendIcon(12.3, false)).toBe("↑");
    });
  });
});
