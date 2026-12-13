import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { PageChrome } from "../src/components/PageChrome";

const html = renderToStaticMarkup(
  <PageChrome
    theme="system"
    lastUpdated={0}
    activeNav="home"
    basePath="/"
    limit={50}
    hours={24}
    title="Desk"
  >
    <p>Reading plane</p>
  </PageChrome>,
);
const document = new JSDOM(html).window.document;

assert.equal(document.querySelectorAll("main#content").length, 1);
assert.equal(document.querySelectorAll("h1").length, 1);
assert.equal(document.querySelector("h1")?.textContent, "Desk");
assert.equal(document.querySelector("main")?.textContent?.includes("Reading plane"), true);

const browse = document.querySelector("details.browse-disclosure");
assert(browse, "mobile navigation needs a native disclosure");
assert.equal(browse.querySelector("summary")?.textContent?.trim(), "Browse");
assert(browse.querySelector('a[href="/topic/spain"]'), "Browse omits a section");
assert(browse.querySelector('a[href="/source/hn"]'), "Browse omits a source");

assert.equal(document.querySelectorAll('nav[aria-label="Sections"]').length, 2);
assert.equal(document.querySelectorAll('nav[aria-label="Sources"]').length, 2);
assert.deepEqual(
  Array.from(document.querySelectorAll(".theme-toggle button[type='submit']")).map(
    (button) => button.textContent,
  ),
  ["auto", "day", "night", "auto", "day", "night"],
);

// Null lastUpdated must never fabricate the current time.
const neverPulledDoc = new JSDOM(
  renderToStaticMarkup(
    <PageChrome theme="system" lastUpdated={null} health={[]}>
      <p>Waiting</p>
    </PageChrome>,
  ),
).window.document;
assert.equal(
  neverPulledDoc.querySelector(".desk__pulled")?.textContent?.trim(),
  "Not pulled yet.",
);
assert.equal(neverPulledDoc.querySelector(".desk__pulled time"), null);

// Singular hour grammar for 1-hour window.
const oneHourDoc = new JSDOM(
  renderToStaticMarkup(
    <PageChrome
      theme="system"
      lastUpdated={0}
      basePath="/"
      limit={50}
      hours={1}
      title="Desk"
      health={[]}
    >
      <p>Reading plane</p>
    </PageChrome>,
  ),
).window.document;
assert.equal(
  oneHourDoc.querySelector(".desk__summary")?.textContent?.trim(),
  "Up to 50 headlines from the last 1 hour.",
);

console.log("page-chrome.test.tsx: all assertions passed");
