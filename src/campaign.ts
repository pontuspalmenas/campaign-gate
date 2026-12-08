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

/** Demo fixture for the Spring Edit hero preflight. */
export const campaign: Campaign = {
  id: "spring-edit",
  name: "Spring Edit",
  season: "FY26 Q1",
  headline: "Make the season unmistakable",
  subcopy: "Homepage hero for the seasonal edit, cleared for release.",
  ctaLabel: "Shop the edit",
  ctaBackground: "#1E4ED8",
  ctaText: "#FFFFFF",
  brandColor: "#C4371A",
  disclaimer: "Placeholder legal copy — full disclaimer pending legal review.",
};