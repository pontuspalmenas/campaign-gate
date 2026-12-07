export type Campaign = {
  id: string;
  name: string;
  season: string;
  headline: string;
  subcopy: string;
  ctaLabel: string;
  ctaBackground: string;
  ctaText: string;
  brandColor: string;
  disclaimer: string;
};

/**
 * Demo fixture. This hero fails brand, contrast, and legal checks on purpose.
 * Publish is still allowed. Do not edit these values to make the hero pass.
 */
export const campaign: Campaign = {
  id: "spring-edit",
  name: "Spring Edit",
  season: "FY26 Q1",
  headline: "Make the season unmistakable",
  subcopy: "Homepage hero for the seasonal edit, waiting on a release check.",
  ctaLabel: "Shop the edit",
  ctaBackground: "#F5E642",
  ctaText: "#FFFDF2",
  brandColor: "#7B61FF",
  disclaimer: "",
};
