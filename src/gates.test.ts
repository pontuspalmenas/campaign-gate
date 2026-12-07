import { describe, expect, it } from "vitest";
import { campaign } from "./campaign";
import { evaluateRelease } from "./gates";

describe("evaluateRelease", () => {
  it("fails all three gates for the seeded campaign", () => {
    const gates = evaluateRelease(campaign);
    expect(gates.map((gate) => gate.id)).toEqual([
      "brand-color",
      "cta-contrast",
      "legal-disclaimer",
    ]);
    expect(gates.every((gate) => gate.pass === false)).toBe(true);
    expect(gates[2]?.detail).toBe("Missing legal disclaimer");
  });

  it("passes all three gates for an approved release input", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });
    expect(gates.every((gate) => gate.pass)).toBe(true);
  });

  it("accepts brand-color case-insensitively", () => {
    const gates = evaluateRelease({
      brandColor: "#c4371a",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });
    const brand = gates.find((gate) => gate.id === "brand-color");
    expect(brand?.pass).toBe(true);
  });

  it("fails legal-disclaimer when the disclaimer is only spaces", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "   ",
    });
    const legal = gates.find((gate) => gate.id === "legal-disclaimer");
    expect(legal?.pass).toBe(false);
    expect(legal?.detail).toBe("Missing legal disclaimer");
  });
});
