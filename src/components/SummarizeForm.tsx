"use client";

import { useEffect, useRef, useState } from "react";
import { unlockAndSummarizeAction } from "@/app/summarize/actions";
import { SUMMARIZE_PW_KEY } from "@/lib/summarize-client";

export function SummarizeForm({
  url,
  title,
  unlocked,
  autoUnlock = true,
}: {
  url: string;
  title: string;
  unlocked: boolean;
  /** False once the page has reported an error: a stored password that failed
   *  must not be retried, or the redirect lands back here and submits again. */
  autoUnlock?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const autoTried = useRef(false);
  const [pending, setPending] = useState(false);
  const [urlInvalid, setUrlInvalid] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  const fromFeed = Boolean(url);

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
        setPending(true);
      }}
    >
      {fromFeed ? (
        <>
          {title ? <p className="brief-context__title">{title}</p> : null}
          <p className="brief-context__url">
            <a href={url} rel="noopener noreferrer">
              {hostname(url)}
            </a>
          </p>
          <input type="hidden" name="url" value={url} />
          <input type="hidden" name="title" value={title} />
        </>
      ) : (
        <>
          <label htmlFor="url">Article URL</label>
          <input
            id="url"
            type="url"
            name="url"
            required
            defaultValue={url}
            aria-invalid={urlInvalid ? "true" : "false"}
            aria-describedby={urlInvalid ? "url-error" : undefined}
            onInvalid={() => setUrlInvalid(true)}
            onBlur={(e) => setUrlInvalid(!e.currentTarget.validity.valid)}
            onChange={(e) => {
              if (urlInvalid && e.currentTarget.validity.valid) {
                setUrlInvalid(false);
              }
            }}
          />
          {urlInvalid ? (
            <p className="field-error" id="url-error" role="status">
              Enter a full article URL starting with https://.
            </p>
          ) : null}

          <label htmlFor="title">Title (optional)</label>
          <input id="title" type="text" name="title" defaultValue={title} />
        </>
      )}

      {!unlocked ? (
        <>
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
            aria-invalid={passwordInvalid ? "true" : "false"}
            aria-describedby={
              passwordInvalid
                ? "password-hint password-error"
                : "password-hint"
            }
            onInvalid={() => setPasswordInvalid(true)}
            onBlur={(e) => setPasswordInvalid(!e.currentTarget.validity.valid)}
            onChange={(e) => {
              if (passwordInvalid && e.currentTarget.validity.valid) {
                setPasswordInvalid(false);
              }
            }}
            autoFocus={fromFeed}
          />
          {passwordInvalid ? (
            <p className="field-error" id="password-error" role="status">
              Enter the desk password to write this summary.
            </p>
          ) : null}
        </>
      ) : (
        <p className="meta meta--wrap">
          {pending ? "Writing summary…" : "Desk unlocked — ready to summarize."}
        </p>
      )}

      <button type="submit" disabled={pending}>
        {pending ? "Writing summary…" : "Write summary"}
      </button>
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
