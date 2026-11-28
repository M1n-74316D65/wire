import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";

const directory = await mkdtemp(path.join(tmpdir(), "wire-feed-route-"));
process.env.WIRE_DB_PATH = path.join(directory, "feed.sqlite");

try {
  const database = new Database(process.env.WIRE_DB_PATH);
  database.exec(`
    CREATE TABLE headlines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      published_at INTEGER NOT NULL,
      hn_url TEXT,
      ingested_at INTEGER NOT NULL,
      topic TEXT,
      UNIQUE(source_slug, url)
    );
  `);

  const now = Date.now();
  const insert = database.prepare(
    `INSERT INTO headlines
      (source_slug, title, url, published_at, hn_url, ingested_at, topic)
     VALUES (?, ?, ?, ?, NULL, ?, ?)`,
  );
  for (let index = 0; index < 6; index += 1) {
    const sourceSlug = index % 2 === 0 ? "hn" : "verge";
    insert.run(
      sourceSlug,
      `Home ${index}`,
      `https://example.com/home-${index}`,
      now - index * 1000,
      now,
      "tech",
    );
  }
  insert.run("bbc", "Non-home", "https://example.com/non-home", now + 1000, now, "news");
  insert.run("hn", "Old", "https://example.com/old", now - 25 * 60 * 60 * 1000, now, "tech");
  database.close();

  const { GET } = await import("../src/app/api/feed/route");
  const response = await GET(
    new Request("http://localhost/api/feed?limit=5&hours=24"),
  );

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");

  const body = await response.json();
  assert.equal(body.limit, 5);
  assert.equal(body.hours, 24);
  assert.equal(body.headlines.length, 5);
  assert.deepEqual(
    body.headlines.map((headline: { title: string }) => headline.title),
    ["Home 0", "Home 1", "Home 2", "Home 3", "Home 4"],
  );
  assert.deepEqual(
    body.headlines.map((headline: { sourceName: string }) => headline.sourceName),
    ["Hacker News", "The Verge", "Hacker News", "The Verge", "Hacker News"],
  );

  for (let index = 0; index < body.headlines.length; index += 1) {
    const headline = body.headlines[index];
    assert.equal(headline.sourceSlug, index % 2 === 0 ? "hn" : "verge");
    assert.equal(headline.url, `https://example.com/home-${index}`);
    if (index > 0) {
      assert(body.headlines[index - 1].publishedAt > headline.publishedAt);
    }
  }

  const { getDb } = await import("../src/lib/db");
  getDb().close();
} finally {
  await rm(directory, { recursive: true, force: true });
}

console.log("feed-route.test.ts: all assertions passed");
