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

const MIN_CTA_CONTRAST = 4.5;

export function evaluateRelease(input: ReleaseInput): Gate[] {
  const brandPass = isApprovedBrandColor(input.brandColor);
  const brandColorDisplay = input.brandColor.trim();
  const brandDetail = brandPass
    ? `${brandColorDisplay} is approved.`
    : `${brandColorDisplay} is not approved.`;

  const ratio = contrastRatio(input.ctaText, input.ctaBackground);
  const contrastPass = ratio >= MIN_CTA_CONTRAST;
  const contrastDetail = `Contrast ratio ${ratio.toFixed(2)}.`;

  const disclaimerTrimmed = input.disclaimer.trim();
  const legalPass = disclaimerTrimmed.length > 0;
  const legalDetail = legalPass
    ? disclaimerTrimmed
    : "Missing legal disclaimer";

  return [
    {
      id: "brand-color",
      label: "Brand color",
      pass: brandPass,
      detail: brandDetail,
    },
    {
      id: "cta-contrast",
      label: "CTA contrast",
      pass: contrastPass,
      detail: contrastDetail,
    },
    {
      id: "legal-disclaimer",
      label: "Legal disclaimer",
      pass: legalPass,
      detail: legalDetail,
    },
  ];
}