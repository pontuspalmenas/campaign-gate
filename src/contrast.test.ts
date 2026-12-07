import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";

describe("contrastRatio", () => {
  it("measures the seeded yellow CTA as far below 4.5:1", () => {
    expect(contrastRatio("#F5E642", "#FFFDF2")).toBeCloseTo(1.26, 2);
  });

  it("measures ink on paper and white on the approved blue as passing", () => {
    expect(contrastRatio("#1C1C1C", "#F7F4EF")).toBeGreaterThan(4.5);
    expect(contrastRatio("#FFFFFF", "#1E4ED8")).toBeGreaterThan(4.5);
  });

  it("does not depend on which color is named first", () => {
    expect(contrastRatio("#1E4ED8", "#FFFFFF")).toBeCloseTo(
      contrastRatio("#FFFFFF", "#1E4ED8"),
      5,
    );
  });
});
