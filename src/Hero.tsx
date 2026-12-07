import type { Campaign } from "./campaign";

export function Hero({ campaign }: { campaign: Campaign }) {
  return (
    <section className="hero" aria-label="Campaign preview">
      <div className="hero-canvas">
        <p className="eyebrow" style={{ color: campaign.brandColor }}>
          {campaign.name}
        </p>
        <h2>{campaign.headline}</h2>
        <p className="subcopy">{campaign.subcopy}</p>
        <span
          className="cta"
          style={{
            background: campaign.ctaBackground,
            color: campaign.ctaText,
          }}
        >
          {campaign.ctaLabel}
        </span>
        <p className="legal">
          {campaign.disclaimer.trim() || "\u00a0"}
        </p>
      </div>
    </section>
  );
}
