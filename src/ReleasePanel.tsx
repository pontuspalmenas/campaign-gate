import type { Campaign } from "./campaign";

export function ReleasePanel({
  campaign,
  published,
  onPublish,
}: {
  campaign: Campaign;
  published: boolean;
  onPublish: () => void;
}) {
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

      <p className="gap">No release checks yet. Publish is always available.</p>

      {published ? (
        <p className="banner" role="status">
          Published to the preview channel.
        </p>
      ) : null}

      <button id="publish" type="button" onClick={onPublish}>
        Publish
      </button>
    </aside>
  );
}
