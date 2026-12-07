/** Colors a campaign is allowed to use. Do not add colors to make a hero pass. */
export const APPROVED_BRAND_COLORS = [
  "#1C1C1C",
  "#F7F4EF",
  "#C4371A",
  "#1E4ED8",
  "#FFFFFF",
] as const;

export function isApprovedBrandColor(color: string): boolean {
  const normalized = color.trim().toLowerCase();
  return APPROVED_BRAND_COLORS.some(
    (approved) => approved.toLowerCase() === normalized,
  );
}
