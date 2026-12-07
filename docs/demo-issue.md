# Add a release checklist that blocks Publish

Campaign Gate previews the Spring Edit hero before it is published. Publish currently succeeds even when the hero fails its brand, contrast, and legal checks. The seeded hero must keep failing. Do not edit `src/campaign.ts` to make it pass.

## Add `src/gates.ts`

Export these types and function:

```ts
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

export function evaluateRelease(input: ReleaseInput): Gate[];
```

Return the three gates in this order:

1. `brand-color` passes only when `brandColor` is in `APPROVED_BRAND_COLORS` from `src/brand.ts`. Match case-insensitively. Use `isApprovedBrandColor`. On failure, `detail` names the color and says it is not approved.
2. `cta-contrast` passes only when `contrastRatio(ctaText, ctaBackground)` from `src/contrast.ts` is greater than or equal to 4.5. `detail` includes the ratio rounded to two decimal places.
3. `legal-disclaimer` passes only when `disclaimer.trim()` is non-empty. On failure, `detail` is `Missing legal disclaimer`.

## Show it on the page

In the release panel, render one row per gate with its pass or fail state and its detail. The Publish button stays disabled while any gate fails. When every gate passes, Publish behaves as it does now. Remove the sentence that says there are no release checks yet.

Do not invent brand colors. Do not edit `.github/`, `AGENTS.md`, or anything under `.cursor/`.

## Add `src/gates.test.ts`

Cover at least these cases:

- The seeded campaign fails all three gates. Read it from `src/campaign.ts`.
- Brand `#C4371A`, call-to-action text `#FFFFFF` on background `#1E4ED8`, and disclaimer `Terms apply.` passes all three.
- Brand `#c4371a` passes `brand-color`.
- A disclaimer of only spaces fails `legal-disclaimer`.
