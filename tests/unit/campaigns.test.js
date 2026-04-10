import {
  CAMPAIGN_COLUMNS,
  filterCampaignsByStatus,
  generateCSVContent,
  getRoasClass,
  sortCampaigns,
} from "../../js/campaignsPure.mjs";

const row = (overrides = {}) => ({
  name: "Campaign",
  channel: "Meta",
  spend: 100000,
  leads: 1000,
  ctr: 2.0,
  cpl: 100,
  roas: 3.0,
  status: "Active",
  ...overrides,
});

describe("campaigns pure helpers (campaignsPure.mjs)", () => {
  describe("sortCampaigns", () => {
    it("sorts by cpl ascending with lowest CPL first", () => {
      const data = [
        row({ name: "High CPL", cpl: 90 }),
        row({ name: "Low CPL", cpl: 30 }),
        row({ name: "Mid CPL", cpl: 55 }),
      ];
      const sorted = sortCampaigns(data, "cpl", "asc");
      expect(sorted.map((r) => r.cpl)).toEqual([30, 55, 90]);
    });

    it("sorts by roas descending with highest ROAS first", () => {
      const data = [
        row({ name: "Low", roas: 2.0 }),
        row({ name: "High", roas: 5.5 }),
        row({ name: "Mid", roas: 3.5 }),
      ];
      const sorted = sortCampaigns(data, "roas", "desc");
      expect(sorted.map((r) => r.roas)).toEqual([5.5, 3.5, 2.0]);
    });

    it("reverses order when using desc vs asc on the same field", () => {
      const data = [
        row({ name: "B" }),
        row({ name: "A" }),
        row({ name: "C" }),
      ];
      const asc = sortCampaigns(data, "name", "asc");
      const desc = sortCampaigns(data, "name", "desc");
      expect(asc.map((r) => r.name).join()).toBe("A,B,C");
      expect(desc.map((r) => r.name).join()).toBe("C,B,A");
    });
  });

  describe("filterCampaignsByStatus", () => {
    const mixed = [
      row({ name: "A", status: "Active" }),
      row({ name: "B", status: "Paused" }),
      row({ name: "C", status: "Active" }),
    ];

    it('returns only Active rows when filtering "Active"', () => {
      const out = filterCampaignsByStatus(mixed, "Active");
      expect(out).toHaveLength(2);
      expect(out.every((r) => r.status === "Active")).toBe(true);
    });

    it('returns all campaigns when filtering "All"', () => {
      const out = filterCampaignsByStatus(mixed, "All");
      expect(out).toHaveLength(3);
    });

    it("returns an empty array for an empty input array", () => {
      expect(filterCampaignsByStatus([], "Active")).toEqual([]);
      expect(filterCampaignsByStatus([], "All")).toEqual([]);
    });
  });

  describe("generateCSVContent", () => {
    const one = row({
      name: "Test Campaign",
      channel: "Google Ads",
      cpl: 45,
    });

    it("uses a header row as the first line", () => {
      const csv = generateCSVContent([one]);
      const lines = csv.split(/\r\n/).filter(Boolean);
      const expectedHeader = CAMPAIGN_COLUMNS.map((c) => c.label).join(",");
      expect(lines[0]).toBe(expectedHeader);
    });

    it("has as many data lines as there are campaigns", () => {
      const data = [one, row({ name: "Second" })];
      const csv = generateCSVContent(data);
      const lines = csv.split(/\r\n/).filter(Boolean);
      expect(lines.length - 1).toBe(data.length);
    });

    it("formats CPL values with a rupee symbol", () => {
      const csv = generateCSVContent([one]);
      expect(csv).toContain("₹");
      expect(csv).toContain("45");
    });
  });

  describe("getRoasClass", () => {
    it("classifies high ROAS", () => {
      expect(getRoasClass(3.5)).toBe("high");
    });

    it("classifies medium ROAS", () => {
      expect(getRoasClass(2.0)).toBe("medium");
    });

    it("classifies low ROAS", () => {
      expect(getRoasClass(1.2)).toBe("low");
    });
  });
});
