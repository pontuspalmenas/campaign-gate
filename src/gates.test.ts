import { describe, expect, it } from "vitest";
import { campaign } from "./campaign";
import { evaluateRelease } from "./gates";

describe("evaluateRelease", () => {
  it("fails all three gates for the seeded campaign", () => {
    const gates = evaluateRelease({
      brandColor: campaign.brandColor,
      ctaBackground: campaign.ctaBackground,
      ctaText: campaign.ctaText,
      disclaimer: campaign.disclaimer,
    });

    expect(gates.map((gate) => gate.pass)).toEqual([false, false, false]);
  });

  it("passes all three gates for approved brand, contrast, and disclaimer", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gates.map((gate) => gate.pass)).toEqual([true, true, true]);
  });

  it("passes brand-color for lowercase approved hex", () => {
    const gates = evaluateRelease({
      brandColor: "#c4371a",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gates.find((gate) => gate.id === "brand-color")?.pass).toBe(true);
  });

  it("fails legal-disclaimer when disclaimer is only spaces", () => {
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