"use client";

import { useEffect, useRef, useState } from "react";

export function CopySummaryButton({
  title,
  url,
  text,
}: {
  title?: string;
  url?: string;
  text: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const parts: string[] = [];
    if (title?.trim()) parts.push(title.trim());
    parts.push(text.trim());
    if (url?.trim()) parts.push(url.trim());
    const payload = parts.join("\n\n");

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload);
      } else {
        copyViaSelection(payload);
      }
      setStatus("copied");
    } catch {
      try {
        copyViaSelection(payload);
        setStatus("copied");
      } catch {
        setStatus("failed");
      }
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus("idle"), 2200);
  }

  const label =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Copy failed"
        : "Copy brief";

  return (
    <>
      <button
        type="button"
        className="brief-card__copy"
        data-state={status}
        onClick={handleCopy}
      >
        <svg
          className="brief-card__copy-icon"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          {status === "copied" ? (
            <path
              d="M2.5 7.5 5.5 10.5 11.5 3.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="square"
            />
          ) : (
            <>
              <rect
                x="4.5"
                y="4.5"
                width="7"
                height="7"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path
                d="M9.5 4.5V2.5h-7v7h2"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </>
          )}
        </svg>
        <span>{label}</span>
      </button>
      <span className="visually-hidden" aria-live="polite" aria-atomic="true">
        {status === "copied"
          ? "Summary copied to clipboard."
          : status === "failed"
            ? "Could not copy summary to clipboard."
            : ""}
      </span>
    </>
  );
}

/** Fallback for plain-HTTP self-hosted origins where navigator.clipboard is restricted. */
function copyViaSelection(text: string): void {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.insetBlockStart = "-9999px";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(area);
  if (!ok) throw new Error("Copy command unavailable");
}
