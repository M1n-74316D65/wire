"use client";

import { useEffect, useRef, useState } from "react";
import { unlockAndBriefAction } from "@/app/brief/actions";
import { SUMMARIZE_PW_KEY } from "@/lib/summarize-client";

export function BriefForm({
  day,
  unlocked,
  autoUnlock = true,
}: {
  day: string;
  unlocked: boolean;
  /** False once the page has reported an error: a stored password that failed
   *  must not be retried, or the redirect lands back here and submits again. */
  autoUnlock?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const autoTried = useRef(false);
  const [pending, setPending] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);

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
      action={unlockAndBriefAction}
      className="summarize-form brief-form"
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const pw = String(fd.get("password") || "");
        if (pw) localStorage.setItem(SUMMARIZE_PW_KEY, pw);
        setPasswordInvalid(false);
        setPending(true);
      }}
    >
      <input type="hidden" name="day" value={day} />
      {!unlocked ? (
        <>
          <label htmlFor="brief-password">Desk password</label>
          <p className="meta meta--wrap field-hint" id="brief-password-hint">
            Kept in this browser so the next tap skips the form.
          </p>
          <input
            id="brief-password"
            type="password"
            name="password"
            required
            autoComplete="current-password"
            aria-invalid={passwordInvalid ? "true" : "false"}
            aria-describedby={
              passwordInvalid
                ? "brief-password-hint brief-password-error"
                : "brief-password-hint"
            }
            onInvalid={() => setPasswordInvalid(true)}
            onBlur={(e) => setPasswordInvalid(!e.currentTarget.validity.valid)}
            onChange={(e) => {
              if (passwordInvalid && e.currentTarget.validity.valid) {
                setPasswordInvalid(false);
              }
            }}
            autoFocus
          />
          {passwordInvalid ? (
            <p className="field-error" id="brief-password-error" role="status">
              Enter the desk password to write the daily brief.
            </p>
          ) : null}
        </>
      ) : (
        <p className="meta meta--wrap">
          {pending ? "Writing daily brief…" : "Desk unlocked — ready to write."}
        </p>
      )}
      <button type="submit" disabled={pending}>
        {pending ? "Writing brief…" : "Write daily brief"}
      </button>
    </form>
  );
}
