import { describe, expect, it } from "vitest";
import { campaign } from "./campaign";
import { contrastRatio } from "./contrast";
import { evaluateRelease, type GateId } from "./gates";

const gateIds: GateId[] = ["brand-color", "cta-contrast", "legal-disclaimer"];

const passingRelease = {
  brandColor: "#C4371A",
  ctaBackground: "#1E4ED8",
  ctaText: "#FFFFFF",
  disclaimer: "Terms apply.",
};

describe("evaluateRelease", () => {
  it("fails all three gates for the seeded campaign", () => {
    const gates = evaluateRelease(campaign);

    expect(gates.map((gate) => gate.id)).toEqual(gateIds);
    expect(gates.map((gate) => gate.pass)).toEqual([false, false, false]);
    expect(gates[0]?.detail).toContain(campaign.brandColor);
    expect(gates[0]?.detail).toContain("not approved");
    expect(gates[1]?.detail).toContain(
      contrastRatio(campaign.ctaText, campaign.ctaBackground).toFixed(2),
    );
    expect(gates[2]?.detail).toBe("Missing legal disclaimer");
  });

  it("passes all three for an approved brand, sufficient contrast, and a disclaimer", () => {
    const gates = evaluateRelease(passingRelease);

    expect(gates.map((gate) => gate.id)).toEqual(gateIds);
    expect(gates.every((gate) => gate.pass)).toBe(true);
    expect(gates[1]?.detail).toContain(
      contrastRatio(
        passingRelease.ctaText,
        passingRelease.ctaBackground,
      ).toFixed(2),
    );
  });

  it("accepts a lowercase approved brand color", () => {
    const gates = evaluateRelease({
      ...passingRelease,
      brandColor: "#c4371a",
    });

    expect(gates.find((gate) => gate.id === "brand-color")?.pass).toBe(true);
  });

  it("fails legal-disclaimer when the disclaimer is only spaces", () => {
    const gates = evaluateRelease({
      ...passingRelease,
      disclaimer: "   ",
    });
    const legal = gates.find((gate) => gate.id === "legal-disclaimer");

    expect(legal?.pass).toBe(false);
    expect(legal?.detail).toBe("Missing legal disclaimer");
  });
});
