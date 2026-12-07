import { describe, expect, it } from "vitest";
import { APPROVED_BRAND_COLORS, isApprovedBrandColor } from "./brand";

describe("isApprovedBrandColor", () => {
  it("accepts each approved color, ignoring case and surrounding space", () => {
    for (const color of APPROVED_BRAND_COLORS) {
      expect(isApprovedBrandColor(`  ${color.toLowerCase()}  `)).toBe(true);
    }
  });

  it("rejects a color outside the approved list", () => {
    expect(isApprovedBrandColor("#7B61FF")).toBe(false);
  });
});
