import {
  calculateCPLByChannel,
  calculateTotalBudget,
  getTopChannel,
  validateAllocationSums100,
} from "../../js/budgetPure.mjs";

const MOCK_ALLOCATION = [
  { channel: "Google Ads", budget: 380000, percentage: 38 },
  { channel: "Meta", budget: 270000, percentage: 27 },
  { channel: "SEO", budget: 210000, percentage: 21 },
  { channel: "Direct", budget: 140000, percentage: 14 },
];

describe("budget pure helpers (budgetPure.mjs)", () => {
  describe("calculateTotalBudget", () => {
    it("returns the sum of all budget values", () => {
      expect(calculateTotalBudget(MOCK_ALLOCATION)).toBe(1000000);
    });

    it("returns 0 for an empty array", () => {
      expect(calculateTotalBudget([])).toBe(0);
    });
  });

  describe("getTopChannel", () => {
    it('returns "Google Ads" for mock allocation (highest budget)', () => {
      expect(getTopChannel(MOCK_ALLOCATION)).toBe("Google Ads");
    });
  });

  describe("calculateCPLByChannel", () => {
    it("returns rounded budget divided by leads", () => {
      expect(calculateCPLByChannel(6972000, 4744)).toBe(1470);
    });

    it("returns Infinity when leads are zero", () => {
      expect(calculateCPLByChannel(100000, 0)).toBe(Infinity);
    });
  });

  describe("validateAllocationSums100", () => {
    it("returns true when percentages sum to 100", () => {
      expect(validateAllocationSums100(MOCK_ALLOCATION)).toBe(true);
    });

    it("returns false when percentages sum to 99", () => {
      expect(
        validateAllocationSums100([
          { channel: "A", budget: 0, percentage: 33 },
          { channel: "B", budget: 0, percentage: 33 },
          { channel: "C", budget: 0, percentage: 33 },
        ]),
      ).toBe(false);
    });
  });
});
