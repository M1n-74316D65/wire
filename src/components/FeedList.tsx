import Link from "next/link";
import { AiLink } from "@/components/AiLink";
import { summarizeConfigured } from "@/lib/env";
import type { Headline } from "@/lib/queries";
import { getSource, sourceColor } from "@/lib/sources";
import { absoluteTime, relativeTime } from "@/lib/time";

export function FeedList({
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
    const showEverything = !canWiden && basePath !== "/topic/all";
    return (
      <div className="empty-state">
        <p className="empty-state__title">Nothing in this window.</p>
        <p>Choose a section or source to keep reading.</p>
        {canWiden && basePath ? (
          <p className="empty-state__actions">
            <Link href={basePath}>Widen to 24 hours</Link>
          </p>
        ) : showEverything ? (
          <p className="empty-state__actions">
            <Link href="/topic/all">Browse Everything</Link>
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <ol className="feed" role="list">
      {headlines.map((h) => {
        const source = getSource(h.sourceSlug);
        return (
          <li key={`${h.sourceSlug}:${h.url}`} className="feed__item">
            {source ? (
              <Link
                className="feed__source"
                href={`/source/${source.slug}`}
                style={{ ["--source-color" as string]: sourceColor(source.slug) }}
              >
                <span className="feed__source-dot" aria-hidden="true" />
                <span className="feed__source-name">{source.name}</span>
              </Link>
            ) : (
              <span
                className="feed__source"
                style={{
                  ["--source-color" as string]: sourceColor(h.sourceSlug),
                }}
              >
                <span className="feed__source-dot" aria-hidden="true" />
                <span className="feed__source-name">{h.sourceSlug}</span>
              </span>
            )}
            <a
              className="feed__headline"
              href={h.url}
              rel="noopener noreferrer"
            >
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
