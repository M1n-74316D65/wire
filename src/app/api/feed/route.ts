import { NextResponse } from "next/server";
import { getFeed, lastUpdatedLabel } from "@/lib/queries";
import { getSource } from "@/lib/sources";
import { parseHours, parseLimit } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const limit = parseLimit(url.searchParams.get("limit"));
  const hours = parseHours(url.searchParams.get("hours"));
  const headlines = getFeed({ topic: "home", limit, hours });

  return NextResponse.json(
    {
      lastUpdated: lastUpdatedLabel(),
      limit,
      hours,
      headlines: headlines.map((headline) => ({
        title: headline.title,
        url: headline.url,
        publishedAt: headline.publishedAt,
        hnUrl: headline.hnUrl,
        sourceSlug: headline.sourceSlug,
        sourceName: getSource(headline.sourceSlug)?.name ?? headline.sourceSlug,
      })),
    },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
