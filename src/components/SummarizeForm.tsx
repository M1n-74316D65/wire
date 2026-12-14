"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { unlockAndSummarizeAction } from "@/app/summarize/actions";
import { SUMMARIZE_PW_KEY } from "@/lib/summarize-client";
import { absoluteTime } from "@/lib/time";

const URL_ERROR_TEXT = "Enter a full article URL starting with https://.";
const PASSWORD_ERROR_TEXT = "Enter the desk password to write this summary.";

export function SummarizeForm({
  url,
  title,
  unlocked,
  autoUnlock = true,
  sourceName,
  sourceSlug,
  publishedAt,
}: {
  url: string;
  title: string;
  unlocked: boolean;
  /** False once the page has reported an error: a stored password that failed
   *  must not be retried, or the redirect lands back here and submits again. */
  autoUnlock?: boolean;
  sourceName?: string;
  sourceSlug?: string;
  publishedAt?: number;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const autoTried = useRef(false);
  const [pending, setPending] = useState(false);
  const [urlDirty, setUrlDirty] = useState(false);
  const [passwordDirty, setPasswordDirty] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [urlInvalid, setUrlInvalid] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  const [liveError, setLiveError] = useState("");
  const fromFeed = Boolean(url);
  const host = url ? hostname(url) : "";

  useEffect(() => {
    if (unlocked || autoTried.current) return;
    const pw = localStorage.getItem(SUMMARIZE_PW_KEY);
    if (!pw) return;
    if (!autoUnlock) {
      localStorage.removeItem(SUMMARIZE_PW_KEY);
      return;
    }
    if (!formRef.current) return;
    autoTried.current = true;
    const input = formRef.current.querySelector<HTMLInputElement>(
      'input[name="password"]',
    );
    if (input) input.value = pw;
    formRef.current.requestSubmit();
  }, [unlocked, autoUnlock]);

  return (
    <form
      ref={formRef}
      action={unlockAndSummarizeAction}
      className="summarize-form"
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const pw = String(fd.get("password") || "");
        if (pw) localStorage.setItem(SUMMARIZE_PW_KEY, pw);
        setUrlInvalid(false);
        setPasswordInvalid(false);
        setLiveError("");
        setPending(true);
      }}
    >
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {liveError}
      </p>

      {fromFeed ? (
        <header className="brief-context">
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
            {sourceName && sourceSlug ? (
              <Link
                className="brief-card__source-name"
                href={`/source/${sourceSlug}`}
              >
                {sourceName}
              </Link>
            ) : (
              <span className="brief-card__source-name">{host}</span>
            )}
            {publishedAt ? (
              <>
                <span className="brief-card__sep" aria-hidden="true">
                  ·
                </span>
                <time
                  className="brief-card__date"
                  dateTime={new Date(publishedAt).toISOString()}
                >
                  {absoluteTime(publishedAt)}
                </time>
              </>
            ) : null}
          </div>
          {title ? <h2 className="brief-context__title">{title}</h2> : null}
          <div className="brief-context__links">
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
            <Link className="brief-context__switch" href="/summarize">
              Different URL
            </Link>
          </div>
          <input type="hidden" name="url" value={url} />
          <input type="hidden" name="title" value={title} />
        </header>
      ) : (
        <>
          <div className="summarize-form__field">
            <label htmlFor="url">Article URL</label>
            <input
              id="url"
              type="url"
              name="url"
              required
              defaultValue={url}
              placeholder="https://example.com/article"
              aria-invalid={urlInvalid ? "true" : "false"}
              aria-describedby={urlInvalid ? "url-error" : undefined}
              onInvalid={() => {
                setSubmitted(true);
                setUrlInvalid(true);
                setLiveError(URL_ERROR_TEXT);
              }}
              onBlur={(e) => {
                if (!urlDirty && !submitted) return;
                const invalid = !e.currentTarget.validity.valid;
                setUrlInvalid(invalid);
                setLiveError(invalid ? URL_ERROR_TEXT : "");
              }}
              onChange={(e) => {
                setUrlDirty(true);
                if (urlInvalid && e.currentTarget.validity.valid) {
                  setUrlInvalid(false);
                  setLiveError("");
                }
              }}
            />
            {urlInvalid ? (
              <p className="field-error" id="url-error">
                {URL_ERROR_TEXT}
              </p>
            ) : null}
          </div>

          <div className="summarize-form__field">
            <label htmlFor="title">Title (optional)</label>
            <input
              id="title"
              type="text"
              name="title"
              defaultValue={title}
              placeholder="Headline shown above the summary"
            />
          </div>
        </>
      )}

      {!unlocked ? (
        <div className="summarize-form__field">
          <label htmlFor="password">Desk password</label>
          <p className="meta meta--wrap field-hint" id="password-hint">
            Kept in this browser so the next tap skips the form.
          </p>
          <input
            id="password"
            type="password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="Enter desk password"
            aria-invalid={passwordInvalid ? "true" : "false"}
            aria-describedby={
              passwordInvalid
                ? "password-hint password-error"
                : "password-hint"
            }
            onInvalid={() => {
              setSubmitted(true);
              setPasswordInvalid(true);
              setLiveError(PASSWORD_ERROR_TEXT);
            }}
            onBlur={(e) => {
              if (!passwordDirty && !submitted) return;
              const invalid = !e.currentTarget.validity.valid;
              setPasswordInvalid(invalid);
              setLiveError(invalid ? PASSWORD_ERROR_TEXT : "");
            }}
            onChange={(e) => {
              setPasswordDirty(true);
              if (passwordInvalid && e.currentTarget.validity.valid) {
                setPasswordInvalid(false);
                setLiveError("");
              }
            }}
            autoFocus={fromFeed}
          />
          {passwordInvalid ? (
            <p className="field-error" id="password-error">
              {PASSWORD_ERROR_TEXT}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="meta meta--wrap brief-unlocked-note">
          <span className="brief-unlocked-note__dot" aria-hidden="true" />
          <span>
            {pending
              ? "Writing summary…"
              : "Desk unlocked — ready to summarize."}
          </span>
        </p>
      )}

      <div className="summarize-form__actions">
        <button type="submit" disabled={pending}>
          {pending ? "Writing summary…" : "Write summary"}
        </button>
        <Link className="summarize-form__cancel" href="/">
          Desk
        </Link>
      </div>
    </form>
  );
}

function hostname(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return raw;
  }
}
