import { isApprovedBrandColor } from "./brand";
import { contrastRatio } from "./contrast";

export type GateId = "brand-color" | "cta-contrast" | "legal-disclaimer";

export type Gate = {
  id: GateId;
  label: string;
  pass: boolean;
  detail: string;
};

export type ReleaseInput = {
  brandColor: string;
  ctaBackground: string;
  ctaText: string;
  disclaimer: string;
};

export function evaluateRelease(input: ReleaseInput): Gate[] {
  const brandPass = isApprovedBrandColor(input.brandColor);
  const ratio = contrastRatio(input.ctaText, input.ctaBackground);
  const contrastPass = ratio >= 4.5;
  const legalPass = input.disclaimer.trim().length > 0;

  return [
    {
      id: "brand-color",
      label: "Brand color",
      pass: brandPass,
      detail: brandPass
        ? `${input.brandColor} is an approved brand color`
        : `${input.brandColor} is not approved`,
    },
    {
      id: "cta-contrast",
      label: "CTA contrast",
      pass: contrastPass,
      detail: `Contrast ratio is ${ratio.toFixed(2)}:1 (minimum 4.5:1)`,
    },
    {
      id: "legal-disclaimer",
      label: "Legal disclaimer",
      pass: legalPass,
      detail: legalPass ? "Legal disclaimer is present" : "Missing legal disclaimer",
    },
  ];
}