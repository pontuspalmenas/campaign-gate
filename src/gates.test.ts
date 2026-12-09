import { describe, expect, it } from "vitest";
import { campaign } from "./campaign";
import { evaluateRelease } from "./gates";

function gatePass(
  gates: ReturnType<typeof evaluateRelease>,
  id: "brand-color" | "cta-contrast" | "legal-disclaimer",
) {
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

    expect(gatePass(gates, "brand-color")).toBe(false);
    expect(gatePass(gates, "cta-contrast")).toBe(false);
    expect(gatePass(gates, "legal-disclaimer")).toBe(false);
  });

  it("passes all three gates for approved brand, passing CTA, and disclaimer", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gatePass(gates, "brand-color")).toBe(true);
    expect(gatePass(gates, "cta-contrast")).toBe(true);
    expect(gatePass(gates, "legal-disclaimer")).toBe(true);
  });

  it("passes brand-color for mixed-case approved hex", () => {
    const gates = evaluateRelease({
      brandColor: "#c4371a",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });

    expect(gatePass(gates, "brand-color")).toBe(true);
  });

  it("fails legal-disclaimer when disclaimer is only spaces", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "   ",
    });

    expect(gatePass(gates, "legal-disclaimer")).toBe(false);
    expect(gates.find((g) => g.id === "legal-disclaimer")?.detail).toBe(
      "Missing legal disclaimer",
    );
  });
});