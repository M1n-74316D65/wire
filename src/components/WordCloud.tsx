import Link from "next/link";

type WordFrequency = { word: string; count: number };

export function WordCloud({
  words,
  hours,
}: {
  words: WordFrequency[];
  hours: number;
}) {
  if (words.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">No words in this window.</p>
        <p>
          {hours >= 24
            ? "Choose a section or source to keep reading."
            : "Try a wider window."}
        </p>
        <p className="empty-state__actions">
          {hours < 24 ? (
            <Link href="/words">Widen to 24 hours</Link>
          ) : (
            <Link href="/topic/all">Browse Everything</Link>
          )}
        </p>
      </div>
    );
  }

  const max = words[0]?.count || 1;
  return (
    <div className="wordcloud">
      {words.map(({ word, count }) => {
        const ratio = count / max;
        const size = 0.95 + ratio * 1.85;
        const tier = ratio >= 0.45 ? "high" : ratio >= 0.2 ? "mid" : "low";
        return (
          <span
            key={word}
            className="wordcloud__word"
            data-tier={tier}
            style={{ fontSize: `${size}rem` }}
            title={`${word}: ${count} ${count === 1 ? "headline" : "headlines"}`}
          >
            {word}
            <span className="visually-hidden"> ({count})</span>
          </span>
        );
      })}
    </div>
  );
}
