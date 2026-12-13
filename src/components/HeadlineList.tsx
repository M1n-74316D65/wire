import Link from "next/link";
import { AiLink } from "@/components/AiLink";
import { summarizeConfigured } from "@/lib/env";
import type { Headline } from "@/lib/queries";
import { absoluteTime, relativeTime } from "@/lib/time";

export function HeadlineList({
  headlines,
  now,
  basePath,
  hours,
}: {
  headlines: Headline[];
  now: number;
  basePath?: string;
  hours?: number;
}) {
  const aiEnabled = summarizeConfigured();

  if (headlines.length === 0) {
    const canWiden = Boolean(basePath && hours != null && hours < 24);
    return (
      <div className="empty-state">
        <p className="empty-state__title">No headlines in this window.</p>
        <p>
          {canWiden
            ? "Try a wider window or choose another source."
            : "Choose another source or return to the desk."}
        </p>
        <p className="empty-state__actions">
          {canWiden && basePath ? (
            <Link href={basePath}>Widen to 24 hours</Link>
          ) : (
            <Link href="/">Back to Desk</Link>
          )}
        </p>
      </div>
    );
  }

  return (
    <ol className="headline-list" role="list">
      {headlines.map((h) => {
        return (
          <li key={`${h.sourceSlug}:${h.url}`}>
            <a className="headline" href={h.url} rel="noopener noreferrer">
              {h.title}
            </a>
            <span className="feed__meta">
              <time
                dateTime={new Date(h.publishedAt).toISOString()}
                title={absoluteTime(h.publishedAt)}
              >
                {relativeTime(h.publishedAt, now)}
              </time>
              {h.hnUrl ? (
                <a
                  className="tag"
                  href={h.hnUrl}
                  rel="noopener noreferrer"
                  aria-label={`HN discussion: ${h.title}`}
                >
                  hn
                </a>
              ) : null}
              {aiEnabled ? <AiLink url={h.url} title={h.title} /> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
