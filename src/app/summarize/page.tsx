import Link from "next/link";
import type { Metadata } from "next";
import { CopySummaryButton } from "@/components/CopySummaryButton";
import { ErrorMessages } from "@/components/ErrorMessages";
import { PageChrome } from "@/components/PageChrome";
import { SummarizeForm } from "@/components/SummarizeForm";
import { SummaryBody } from "@/components/SummaryBody";
import { summarizeConfigured } from "@/lib/env";
import { readerMessage } from "@/lib/errors";
import { getHeadlineByUrl, lastUpdatedLabel } from "@/lib/queries";
import { getSource } from "@/lib/sources";
import { getCachedSummary, summarizeUrl } from "@/lib/summarize";
import { isSummarizeUnlocked } from "@/lib/summarize-auth";
import { getTheme } from "@/lib/theme";
import { absoluteTime } from "@/lib/time";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const metadata: Metadata = {
  title: "Summary · wire",
};

type Props = {
  searchParams: Promise<{
    url?: string;
    title?: string;
    run?: string;
    force?: string;
    error?: string;
  }>;
};

export default async function SummarizePage({ searchParams }: Props) {
  const sp = await searchParams;
  const theme = await getTheme();
  const url = (sp.url || "").trim();
  const title = (sp.title || "").trim();
  const unlocked = await isSummarizeUnlocked();
  const configured = summarizeConfigured();
  const queryError = sp.error || null;
  const force = sp.force === "1";
  const wantRun = sp.run === "1" || force;

  const headline = url ? getHeadlineByUrl(url) : null;
  const source = headline ? getSource(headline.sourceSlug) : null;

  let summaryText: string | null = null;
  let cachedTitle: string | null = null;
  let model: string | null = null;
  let createdAt: number | null = null;
  let fromCache = false;
  let runError: string | null = null;

  if (url && configured) {
    const cached = force ? null : getCachedSummary(url);

    if (cached) {
      summaryText = cached.summary;
      cachedTitle = cached.title;
      model = cached.model;
      createdAt = cached.created_at;
      fromCache = true;
    } else if (unlocked && wantRun) {
      try {
        const row = await summarizeUrl({
          url,
          title: title || headline?.title || null,
          force,
        });
        summaryText = row.summary;
        cachedTitle = row.title;
        model = row.model;
        createdAt = row.created_at;
        fromCache = false;
      } catch (err) {
        runError = readerMessage(
          err,
          "The summary could not be written. Try again.",
        );
      }
    }
  }

  const displayTitle = title || cachedTitle || headline?.title || "";
  const host = url ? hostname(url) : "";
  const regenerateHref = url
    ? `/summarize?url=${encodeURIComponent(url)}${displayTitle ? `&title=${encodeURIComponent(displayTitle)}` : ""}&run=1&force=1`
    : "/";

  return (
    <PageChrome
      theme={theme}
      lastUpdated={lastUpdatedLabel()}
      showFilters={false}
      title="Summary"
    >
      <div className="brief-page">
        {!configured ? (
          <div className="brief-notice">
            <p className="lede">
              Not configured. Set <code>AI_API_KEY</code>, <code>AI_MODEL</code>
              , and <code>SUMMARIZE_PASSWORD</code> in <code>.env</code>.
            </p>
            <p className="brief-notice__action">
              <Link href="/">Return to desk</Link>
            </p>
          </div>
        ) : null}

        <ErrorMessages messages={[queryError, runError]} />

        {summaryText ? (
          <article className="brief-card">
            <header className="brief-card__header">
              <div className="brief-card__eyebrow">
                <svg
                  className="brief-card__mark"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M1.75 3h8.5M1.75 6h8.5M1.75 9h5.5"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="square"
                  />
                </svg>
                {source ? (
                  <Link
                    className="brief-card__source-name"
                    href={`/source/${source.slug}`}
                  >
                    {source.name}
                  </Link>
                ) : host ? (
                  <span className="brief-card__source-name">{host}</span>
                ) : (
                  <span className="brief-card__source-name">Brief</span>
                )}
                {headline?.publishedAt ? (
                  <>
                    <span className="brief-card__sep" aria-hidden="true">
                      ·
                    </span>
                    <time
                      className="brief-card__date"
                      dateTime={new Date(headline.publishedAt).toISOString()}
                    >
                      {absoluteTime(headline.publishedAt)}
                    </time>
                  </>
                ) : null}
              </div>

              {displayTitle ? (
                <h2 className="brief-card__title">{displayTitle}</h2>
              ) : null}

              <div className="brief-card__bar">
                <div className="brief-card__links">
                  {url ? (
                    <a
                      className="brief-card__original"
                      href={url}
                      rel="noopener noreferrer"
                    >
                      <span>Read original</span>
                      <span className="brief-card__host"> · {host}</span>
                      <span className="brief-card__arrow" aria-hidden="true">
                        {" "}
                        ↗
                      </span>
                    </a>
                  ) : null}
                  {headline?.hnUrl ? (
                    <a
                      className="brief-card__hn"
                      href={headline.hnUrl}
                      rel="noopener noreferrer"
                    >
                      <span>HN</span>
                      <span className="brief-card__arrow" aria-hidden="true">
                        {" "}
                        ↗
                      </span>
                    </a>
                  ) : null}
                </div>
                <CopySummaryButton
                  title={displayTitle}
                  url={url}
                  text={summaryText}
                />
              </div>
            </header>

            <SummaryBody text={summaryText} />

            <footer className="brief-card__foot">
              <span className="brief-card__provenance meta meta--wrap">
                <span>{fromCache ? "Cached" : "Generated"}</span>
                {model ? (
                  <>
                    <span className="brief-card__sep" aria-hidden="true">
                      ·
                    </span>
                    <span>{model}</span>
                  </>
                ) : null}
                {createdAt ? (
                  <>
                    <span className="brief-card__sep" aria-hidden="true">
                      ·
                    </span>
                    <time dateTime={new Date(createdAt).toISOString()}>
                      {absoluteTime(createdAt)}
                    </time>
                  </>
                ) : null}
              </span>
              <nav className="brief-card__actions" aria-label="Summary actions">
                <Link href={regenerateHref}>Rewrite</Link>
                <Link href="/summarize">New URL</Link>
                <Link href="/">Desk</Link>
              </nav>
            </footer>
          </article>
        ) : configured ? (
          <SummarizeForm
            url={url}
            title={displayTitle}
            unlocked={unlocked}
            autoUnlock={!queryError}
            sourceName={source?.name}
            sourceSlug={source?.slug}
            publishedAt={headline?.publishedAt}
          />
        ) : null}
      </div>
    </PageChrome>
  );
}

function hostname(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return raw;
  }
}
