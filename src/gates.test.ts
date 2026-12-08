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
    expect(gates.map((g) => g.id)).toEqual([
      "brand-color",
      "cta-contrast",
      "legal-disclaimer",
    ]);
    expect(gates.every((g) => !g.pass)).toBe(true);
  });

  it("passes all three gates for an approved release", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gates.every((g) => g.pass)).toBe(true);
  });

  it("passes brand-color for lowercase hex #c4371a", () => {
    const gates = evaluateRelease({
      brandColor: "#c4371a",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    const brandGate = gates.find((g) => g.id === "brand-color");
    expect(brandGate?.pass).toBe(true);
  });

  it("fails legal-disclaimer when disclaimer is only spaces", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "   ",
    });

    const legalGate = gates.find((g) => g.id === "legal-disclaimer");
    expect(legalGate?.pass).toBe(false);
    expect(legalGate?.detail).toBe("Missing legal disclaimer");
  });
});