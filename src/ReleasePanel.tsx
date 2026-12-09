import type { Campaign } from "./campaign";
import { evaluateRelease } from "./gates";

export function ReleasePanel({
  campaign,
  published,
  onPublish,
}: {
  campaign: Campaign;
  published: boolean;
  onPublish: () => void;
}) {
  const gates = evaluateRelease({
    brandColor: campaign.brandColor,
    ctaBackground: campaign.ctaBackground,
    ctaText: campaign.ctaText,
    disclaimer: campaign.disclaimer,
  });
  const allPass = gates.every((gate) => gate.pass);

  return (
    <aside className="panel" aria-label="Release">
      <p className="panel-kicker">Release</p>
      <h3>{campaign.name}</h3>
      <p className="panel-season">{campaign.season}</p>

      <dl className="facts">
        <div>
          <dt>Brand color</dt>
          <dd>
            <span
              className="swatch"
              style={{ background: campaign.brandColor }}
            />
            {campaign.brandColor}
          </dd>
        </div>
        <div>
          <dt>Call to action</dt>
          <dd>
            <span
              className="swatch"
              style={{ background: campaign.ctaBackground }}
            />
            {campaign.ctaText} on {campaign.ctaBackground}
          </dd>
        </div>
        <div>
          <dt>Legal disclaimer</dt>
          <dd>{campaign.disclaimer.trim() || "Empty"}</dd>
        </div>
      </dl>

      <ul className="gates" aria-label="Release checklist">
        {gates.map((gate) => (
          <li key={gate.id} className={gate.pass ? "gate pass" : "gate fail"}>
            <span className="gate-state" aria-hidden="true">
              {gate.pass ? "Pass" : "Fail"}
            </span>
            <span className="gate-label">{gate.label}</span>
            <span className="gate-detail">{gate.detail}</span>
          </li>
        ))}
      </ul>

      {published ? (
        <p className="banner" role="status">
          Published to the preview channel.
        </p>
      ) : null}

      <button
        id="publish"
        type="button"
        onClick={onPublish}
        disabled={!allPass}
      >
        Publish
      </button>
    </aside>
  );
}