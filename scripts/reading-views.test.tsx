import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import { AiLink } from "../src/components/AiLink";
import { BriefForm } from "../src/components/BriefForm";
import { CopySummaryButton } from "../src/components/CopySummaryButton";
import { FeedList } from "../src/components/FeedList";
import { Filters } from "../src/components/Filters";
import { HeadlineList } from "../src/components/HeadlineList";
import { PageChrome } from "../src/components/PageChrome";
import { SummarizeForm } from "../src/components/SummarizeForm";
import { SummaryBody } from "../src/components/SummaryBody";
import { WordCloud } from "../src/components/WordCloud";
import BriefLoading from "../src/app/brief/loading";
import SummarizeLoading from "../src/app/summarize/loading";
import type { Headline } from "../src/lib/queries";

function render(element: React.ReactNode): Document {
  return new JSDOM(renderToStaticMarkup(<>{element}</>)).window.document;
}

const publishedAt = Date.parse("2026-11-22T10:00:00.000Z");
const headlines: Headline[] = [
  {
    title:
      "A deliberately long headline remains complete and readable when the reading column becomes narrow",
    url: "https://example.com/long-story?from=wire&ref=reading",
    publishedAt,
    hnUrl: "https://news.ycombinator.com/item?id=12345",
    sourceSlug: "wired",
    topic: "tech",
  },
  {
    title: "The second story stays second",
    url: "https://example.com/second-story",
    publishedAt: publishedAt - 60 * 60 * 1000,
    hnUrl: null,
    sourceSlug: "arstechnica",
    topic: "tech",
  },
];

const feedDocument = render(<FeedList headlines={headlines} now={publishedAt} />);
const feedItems = [...feedDocument.querySelectorAll("ol.feed > li")];
assert.equal(feedItems.length, 2, "the feed must render both stories");
assert(
  feedItems[0]?.textContent?.includes(headlines[0].title),
  "the first full headline must remain in the first row",
);
assert(
  feedItems[1]?.textContent?.includes(headlines[1].title),
  "input chronology must not be rearranged",
);
assert.equal(
  feedItems[0]?.querySelector(".feed__source")?.getAttribute("href"),
  "/source/wired",
  "the source name must link to its source page",
);
assert.equal(
  feedItems[0]?.querySelector(".feed__headline")?.getAttribute("href"),
  headlines[0].url,
  "the headline must preserve its external destination",
);
assert.equal(
  feedItems[0]?.querySelector('a[aria-label^="HN discussion"]')?.getAttribute("href"),
  headlines[0].hnUrl,
  "the HN discussion link must be preserved",
);
assert.equal(
  feedItems[0]?.querySelector("time")?.getAttribute("datetime"),
  "2026-11-22T10:00:00.000Z",
  "the headline time must retain its machine-readable timestamp",
);
assert.equal(
  feedItems[1]?.querySelector('a[aria-label^="HN discussion"]'),
  null,
  "a story without a discussion must not invent an HN link",
);

const sourceDocument = render(
  <HeadlineList headlines={headlines} now={publishedAt} />,
);
assert(
  sourceDocument.querySelector("ol.headline-list"),
  "source-page headlines must use an ordered list for chronological order",
);

const emptyDocument = render(<FeedList headlines={[]} now={publishedAt} />);
const emptyText = emptyDocument.querySelector(".empty-state")?.textContent ?? "";
assert.match(emptyText, /Nothing in this window\./);
assert.match(emptyText, /Choose a section or source/);
assert.doesNotMatch(
  emptyText,
  /wider time range/,
  "the maximum window must not suggest an unavailable wider range",
);

const filterDocument = render(
  <Filters basePath="/words" limit={25} hours={6} />,
);
assert.equal(
  filterDocument.querySelector("#filter-show")?.parentElement?.querySelector(".is-active")?.getAttribute("aria-current"),
  "page",
  "the selected headline count needs non-color current-page semantics",
);
assert.equal(
  filterDocument.querySelector("#filter-window")?.parentElement?.querySelector(".is-active")?.getAttribute("aria-current"),
  "page",
  "the selected time window needs non-color current-page semantics",
);
assert.equal(
  filterDocument.querySelector('a[href="/words?limit=10&hours=6"]')?.textContent,
  "10",
  "changing the count must preserve the current window",
);
assert.equal(
  filterDocument.querySelector('a[href="/words?limit=25&hours=3"]')?.textContent,
  "3h",
  "changing the window must preserve the current count",
);

const wordsFilters = render(
  <Filters basePath="/words" limit={25} hours={6} showLimit={false} />,
);
assert.equal(
  wordsFilters.querySelector("#filter-show"),
  null,
  "Words must not show a count control that does not affect word frequencies",
);
assert(wordsFilters.querySelector("#filter-window"), "the useful time-window control must remain");

const wordsChrome = render(
  <PageChrome
    theme="system"
    lastUpdated={publishedAt}
    activeNav="words"
    basePath="/words"
    limit={25}
    hours={6}
    showLimit={false}
    title="Words"
    summary="Word size follows frequency in headline titles."
  >
    <p>Frequencies</p>
  </PageChrome>,
);
assert.equal(
  wordsChrome.querySelector("#filter-show"),
  null,
  "PageChrome must forward the Words count-control setting",
);
assert.equal(
  wordsChrome.querySelector(".desk__summary")?.textContent,
  "Word size follows frequency in headline titles.",
  "Words must explain its own visualization rather than promise a headline count",
);

const emptyWords24 = render(<WordCloud words={[]} hours={24} />);
const emptyWordsText = emptyWords24.querySelector(".empty-state")?.textContent ?? "";
assert.match(emptyWordsText, /No words in this window\./);
assert.match(emptyWordsText, /Choose a section or source/);
assert.doesNotMatch(emptyWordsText, /wider window/);

const emptyWords6 = render(<WordCloud words={[]} hours={6} />);
assert.match(
  emptyWords6.querySelector(".empty-state")?.textContent ?? "",
  /Try a wider window\./,
  "a non-maximum empty window can suggest the available wider window",
);

const populatedWords = render(
  <WordCloud words={[{ word: "wire", count: 3 }]} hours={6} />,
);
assert(populatedWords.querySelector(".wordcloud"), "populated words still render the cloud");
assert.match(
  populatedWords.querySelector(".wordcloud")?.textContent ?? "",
  /wire/,
);
assert.equal(
  populatedWords.querySelector(".wordcloud__word")?.getAttribute("data-tier"),
  "high",
  "highest-frequency word gets the high tier",
);

// WCAG 2.5.3 Label in Name: AiLink accessible name must contain visible "brief".
const aiDoc = render(
  <AiLink url="https://example.com/story" title="Quiet desk" />,
);
const aiLink = aiDoc.querySelector("a.tag--ai");
assert(aiLink, "AiLink renders an anchor");
const visibleAiText = aiLink.querySelector(".tag__label")?.textContent?.trim() ?? "";
const ariaAiLabel = aiLink.getAttribute("aria-label") ?? "";
assert(
  ariaAiLabel.toLowerCase().includes(visibleAiText.toLowerCase()),
  `AiLink aria-label ("${ariaAiLabel}") must include visible text ("${visibleAiText}")`,
);

// FeedList and HeadlineList expose absolute-time tooltips and WCAG 2.5.3 HN labels.
assert(
  feedItems[0]?.querySelector("time")?.getAttribute("title"),
  "feed timestamps must include an absolute time tooltip",
);
assert(
  sourceDocument.querySelector("time")?.getAttribute("title"),
  "source timestamps must include an absolute time tooltip",
);
for (const doc of [feedDocument, sourceDocument]) {
  const hnTag = doc.querySelector("a.tag");
  if (hnTag) {
    const label = hnTag.getAttribute("aria-label") ?? "";
    const text = hnTag.textContent?.trim() ?? "";
    assert(
      label.toLowerCase().includes(text.toLowerCase()),
      `HN tag aria-label ("${label}") must include visible text ("${text}")`,
    );
  }
}

// Source empty state matches the shared .empty-state structure with a next action.
const emptySourceDoc = render(
  <HeadlineList headlines={[]} now={publishedAt} basePath="/source/hn" hours={6} />,
);
assert(
  emptySourceDoc.querySelector(".empty-state .empty-state__title"),
  "empty source view must use the shared .empty-state pattern",
);
assert.equal(
  emptySourceDoc.querySelector('.empty-state a[href="/source/hn"]')?.textContent,
  "Widen to 24 hours",
);

// Brief and Summarize loading states preserve the rail and #content landmark.
for (const loadingDoc of [render(<BriefLoading />), render(<SummarizeLoading />)]) {
  assert.equal(loadingDoc.querySelectorAll("main#content").length, 1);
  assert.equal(loadingDoc.querySelectorAll("aside.desk__rail").length, 1);
  assert.equal(
    loadingDoc.querySelector(".brief-page")?.getAttribute("aria-busy"),
    "true",
  );
}

// BriefForm & SummarizeForm: hint precedes input, aria-invalid starts false,
// action labels are distinct, and idle unlocked state does not claim to be writing.
const briefFormDoc = render(<BriefForm day="2026-11-22" unlocked={false} />);
const briefHint = briefFormDoc.querySelector("#brief-password-hint");
const briefInput = briefFormDoc.querySelector("#brief-password");
assert(briefHint && briefInput);
assert.equal(
  Boolean(briefHint.compareDocumentPosition(briefInput) & 4),
  true,
  "BriefForm hint must precede the password input",
);
assert.equal(briefInput.getAttribute("aria-invalid"), "false");
assert.equal(
  briefFormDoc.querySelector("button[type='submit']")?.textContent,
  "Write daily brief",
);

const briefUnlockedDoc = render(<BriefForm day="2026-11-22" unlocked={true} />);
assert.doesNotMatch(
  briefUnlockedDoc.body.textContent ?? "",
  /writing the brief/i,
  "idle unlocked BriefForm must not claim to be writing",
);

const summarizeFormDoc = render(
  <SummarizeForm url="" title="" unlocked={false} />,
);
const sumHint = summarizeFormDoc.querySelector("#password-hint");
const sumInput = summarizeFormDoc.querySelector("#password");
assert(sumHint && sumInput);
assert.equal(
  Boolean(sumHint.compareDocumentPosition(sumInput) & 4),
  true,
  "SummarizeForm hint must precede the password input",
);
assert.equal(sumInput.getAttribute("aria-invalid"), "false");
assert.equal(
  summarizeFormDoc.querySelector("#url")?.getAttribute("aria-invalid"),
  "false",
);
assert.equal(
  summarizeFormDoc.querySelector("button[type='submit']")?.textContent,
  "Write summary",
);

const summarizeUnlockedDoc = render(
  <SummarizeForm url="" title="" unlocked={true} />,
);
assert.doesNotMatch(
  summarizeUnlockedDoc.body.textContent ?? "",
  /writing the brief/i,
  "idle unlocked SummarizeForm must not claim to be writing",
);
assert.equal(
  summarizeFormDoc.querySelector("#url")?.getAttribute("aria-describedby"),
  null,
  "SummarizeForm must not wire aria-describedby to an error before invalidation",
);
assert(
  summarizeFormDoc.querySelector('[aria-live="polite"]'),
  "SummarizeForm must keep a persistent polite live region for validation messages",
);

const fromFeedFormDoc = render(
  <SummarizeForm
    url="https://www.theguardian.com/story"
    title="A quiet wire story"
    unlocked={false}
    sourceName="The Guardian"
    sourceSlug="guardian"
    publishedAt={publishedAt}
  />,
);
assert.equal(
  fromFeedFormDoc.querySelector('.brief-context a[href="/source/guardian"]')?.textContent,
  "The Guardian",
  "from-feed SummarizeForm must link back to the known source",
);
assert.equal(
  fromFeedFormDoc.querySelector('.brief-context a[href="/summarize"]')?.textContent,
  "Different URL",
  "from-feed SummarizeForm must let the reader switch to a different URL",
);
assert.equal(
  fromFeedFormDoc.querySelector(".brief-context time")?.getAttribute("datetime"),
  "2026-11-22T10:00:00.000Z",
);

// SummaryBody structures lead paragraph, bullet points, and closing takeaway.
const summaryBodyDoc = render(
  <SummaryBody
    text={[
      "Lead paragraph summarizing the story.",
      "",
      "- First concrete fact from the article.",
      "- Second concrete fact from the article.",
      "",
      "Closing line on what remains unresolved.",
    ].join("\n")}
  />,
);
assert.equal(
  summaryBodyDoc.querySelector(".brief__lead")?.textContent,
  "Lead paragraph summarizing the story.",
);
assert.equal(summaryBodyDoc.querySelectorAll(".brief__list li").length, 2);
assert.equal(
  summaryBodyDoc.querySelector(".brief__closer")?.textContent,
  "Closing line on what remains unresolved.",
);

// CopySummaryButton provides a clear button label and polite live status.
const copyDoc = render(
  <CopySummaryButton
    title="Story"
    url="https://example.com/story"
    text="Summary body"
  />,
);
assert.equal(
  copyDoc.querySelector('button[type="button"].brief-card__copy')?.textContent,
  "Copy brief",
);
assert(copyDoc.querySelector('[aria-live="polite"]'));
