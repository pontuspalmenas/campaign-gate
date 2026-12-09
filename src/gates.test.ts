import { describe, expect, it } from "vitest";
import { campaign } from "./campaign";
import { evaluateRelease } from "./gates";

function gatePasses(gates: ReturnType<typeof evaluateRelease>, id: string): boolean {
  return gates.find((g) => g.id === id)!.pass;
}

describe("evaluateRelease", () => {
  it("fails all three gates for the seeded campaign", () => {
    const gates = evaluateRelease({
      brandColor: campaign.brandColor,
      ctaBackground: campaign.ctaBackground,
      ctaText: campaign.ctaText,
      disclaimer: campaign.disclaimer,
    });
    expect(gatePasses(gates, "brand-color")).toBe(false);
    expect(gatePasses(gates, "cta-contrast")).toBe(false);
    expect(gatePasses(gates, "legal-disclaimer")).toBe(false);
  });

  it("passes all three gates for an approved, contrasting hero with disclaimer", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });
    expect(gatePasses(gates, "brand-color")).toBe(true);
    expect(gatePasses(gates, "cta-contrast")).toBe(true);
    expect(gatePasses(gates, "legal-disclaimer")).toBe(true);
  });

  it("passes brand-color when the hex is lowercase", () => {
    const gates = evaluateRelease({
      brandColor: "#c4371a",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "Terms apply.",
    });
    expect(gatePasses(gates, "brand-color")).toBe(true);
  });

  it("fails legal-disclaimer when the disclaimer is only spaces", () => {
    const gates = evaluateRelease({
      brandColor: "#C4371A",
      ctaBackground: "#1E4ED8",
      ctaText: "#FFFFFF",
      disclaimer: "   ",
    });
    expect(gatePasses(gates, "legal-disclaimer")).toBe(false);
    expect(gates.find((g) => g.id === "legal-disclaimer")!.detail).toBe(
      "Missing legal disclaimer",
    );
  });
});