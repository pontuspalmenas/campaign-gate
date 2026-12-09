import { describe, expect, it } from "vitest";
import { campaign } from "./campaign";
import { evaluateRelease } from "./gates";

function gatePass(id: "brand-color" | "cta-contrast" | "legal-disclaimer", gates: ReturnType<typeof evaluateRelease>) {
  return gates.find((gate) => gate.id === id)?.pass;
}

describe("evaluateRelease", () => {
  it("fails all three gates for the seeded campaign", () => {
    const gates = evaluateRelease({
      brandColor: campaign.brandColor,
      ctaBackground: campaign.ctaBackground,
      ctaText: campaign.ctaText,
      disclaimer: campaign.disclaimer,
    });

    expect(gates).toHaveLength(3);
    expect(gatePass("brand-color", gates)).toBe(false);
    expect(gatePass("cta-contrast", gates)).toBe(false);
    expect(gatePass("legal-disclaimer", gates)).toBe(false);
  });

  it("passes all three gates for an approved hero configuration", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gatePass("brand-color", gates)).toBe(true);
    expect(gatePass("cta-contrast", gates)).toBe(true);
    expect(gatePass("legal-disclaimer", gates)).toBe(true);
  });

  it("passes brand-color for a lowercase approved hex", () => {
    const gates = evaluateRelease({
      brandColor: "#c4371a",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gatePass("brand-color", gates)).toBe(true);
  });

  it("fails legal-disclaimer when the disclaimer is only spaces", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "   ",
    });

    expect(gatePass("legal-disclaimer", gates)).toBe(false);
    expect(gates.find((gate) => gate.id === "legal-disclaimer")?.detail).toBe(
      "Missing legal disclaimer",
    );
  });
});