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

    expect(gates).toHaveLength(3);
    expect(gates.map((gate) => gate.pass)).toEqual([false, false, false]);
  });

  it("passes all three gates for approved brand, sufficient contrast, and disclaimer", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gates.map((gate) => gate.pass)).toEqual([true, true, true]);
  });

  it("passes brand-color for an approved color with different casing", () => {
    const gates = evaluateRelease({
      brandColor: "#c4371a",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    const brandGate = gates.find((gate) => gate.id === "brand-color");
    expect(brandGate?.pass).toBe(true);
  });

  it("fails legal-disclaimer when the disclaimer is only spaces", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "   ",
    });

    const legalGate = gates.find((gate) => gate.id === "legal-disclaimer");
    expect(legalGate?.pass).toBe(false);
    expect(legalGate?.detail).toBe("Missing legal disclaimer");
  });
});