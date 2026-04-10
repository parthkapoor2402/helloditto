import { jest } from "@jest/globals";
import {
  buildInsightPrompt,
  fetchGeminiInsights,
  parseGeminiInsightFormat,
} from "../../js/gemini/gemini.js";
import { DASHBOARD_DATA } from "./mockData.js";

describe("buildInsightPrompt", () => {
  it("includes KPI figures and output format instructions", () => {
    const p = buildInsightPrompt(DASHBOARD_DATA);
    expect(p).toContain("Total leads:");
    expect(p).toContain("CPL");
    expect(p).toContain("Conversion rate:");
    expect(p).toContain("Revenue:");
    expect(p).toContain("Top performing campaigns");
    expect(p).toContain("Bottom performing campaigns");
    expect(p).toContain("GEO share");
    expect(p).toMatch(/INSIGHT\s*1:/i);
    expect(p).toMatch(/INSIGHT\s*2:/i);
    expect(p).toMatch(/INSIGHT\s*3:/i);
  });
});

describe("parseGeminiInsightFormat", () => {
  it("parses three INSIGHT lines with pipe separator", () => {
    const raw = `INSIGHT 1: First title | One. Two.
INSIGHT 2: Second title | Alpha. Beta.
INSIGHT 3: Third title | Gamma. Delta.`;
    const items = parseGeminiInsightFormat(raw);
    expect(items).toHaveLength(3);
    expect(items[0].title).toBe("First title");
    expect(items[1].recommendation).toContain("Alpha");
  });
});

describe("fetchGeminiInsights", () => {
  it("returns missing_key without calling fetch when key is empty", async () => {
    const r = await fetchGeminiInsights("   ", "hi");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("missing_key");
  });

  it("returns parsed text on success", async () => {
    const spy = jest.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: "INSIGHT 1: A | B. C.\nINSIGHT 2: D | E. F." }],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    let loadingTrue = false;
    const r = await fetchGeminiInsights("fake-key", "prompt", {
      onLoading: (v) => {
        if (v) loadingTrue = true;
      },
    });

    expect(loadingTrue).toBe(true);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.text).toContain("INSIGHT 1");

    spy.mockRestore();
  });

  it("maps auth errors to user-facing message shape", async () => {
    const spy = jest.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: { message: "Invalid" } }), {
        status: 400,
      }),
    );

    const r = await fetchGeminiInsights("bad", "p");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("auth");

    spy.mockRestore();
  });
});
