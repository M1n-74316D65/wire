import Link from "next/link";
import { HOUR_OPTIONS, LIMIT_OPTIONS } from "@/lib/time";

function buildHref(
  basePath: string,
  current: { limit: number; hours: number },
  patch: Partial<{ limit: number; hours: number }>,
) {
  const limit = patch.limit ?? current.limit;
  const hours = patch.hours ?? current.hours;
  const params = new URLSearchParams();
  if (limit !== 50) params.set("limit", String(limit));
  if (hours !== 24) params.set("hours", String(hours));
  const q = params.toString();
  return q ? `${basePath}?${q}` : basePath;
}

export function Filters({
  basePath,
  limit,
  hours,
  showLimit = true,
}: {
  basePath: string;
  limit: number;
  hours: number;
  showLimit?: boolean;
}) {
  const current = { limit, hours };

  return (
    <div className="filters">
      {showLimit ? (
        <div className="filter-group" role="group" aria-labelledby="filter-show">
          <span className="filter-group__label" id="filter-show">
            show
          </span>
          <div className="filter-group__opts">
            {LIMIT_OPTIONS.map((n) =>
              n === limit ? (
                <span key={n} className="is-active" aria-current="page">
                  {n}
                </span>
              ) : (
                <Link key={n} href={buildHref(basePath, current, { limit: n })}>
                  {n}
                </Link>
              ),
            )}
          </div>
        </div>
      ) : null}
      <div
        className="filter-group"
        role="group"
        aria-labelledby="filter-window"
      >
        <span className="filter-group__label" id="filter-window">
          window
        </span>
        <div className="filter-group__opts">
          {HOUR_OPTIONS.map((n) =>
            n === hours ? (
              <span key={n} className="is-active" aria-current="page">
                {n}h
              </span>
            ) : (
              <Link key={n} href={buildHref(basePath, current, { hours: n })}>
                {n}h
              </Link>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
