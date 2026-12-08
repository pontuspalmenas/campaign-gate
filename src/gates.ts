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

const MIN_CONTRAST = 4.5;

export function evaluateRelease(input: ReleaseInput): Gate[] {
  const brandPass = isApprovedBrandColor(input.brandColor);
  const ratio = contrastRatio(input.ctaText, input.ctaBackground);
  const roundedRatio = ratio.toFixed(2);
  const contrastPass = ratio >= MIN_CONTRAST;
  const disclaimer = input.disclaimer.trim();
  const legalPass = disclaimer.length > 0;

  return [
    {
      id: "brand-color",
      label: "Brand color",
      pass: brandPass,
      detail: brandPass
        ? `${input.brandColor} is approved`
        : `${input.brandColor} is not approved`,
    },
    {
      id: "cta-contrast",
      label: "CTA contrast",
      pass: contrastPass,
      detail: `Contrast ${roundedRatio}:1`,
    },
    {
      id: "legal-disclaimer",
      label: "Legal disclaimer",
      pass: legalPass,
      detail: legalPass ? disclaimer : "Missing legal disclaimer",
    },
  ];
}
