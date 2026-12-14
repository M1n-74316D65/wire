/** Render a plain-text brief (lead paragraph, "- " bullets, optional closer) as structured HTML. */
export function SummaryBody({ text }: { text: string }) {
  const blocks = splitBlocks(text);
  const firstListIndex = blocks.findIndex((b) => b.type === "list");

  return (
    <div className="brief">
      {blocks.map((block, i) => {
        if (block.type === "list") {
          return (
            <ul key={i} className="brief__list">
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }

        const isLead = i === 0 && blocks.length > 1;
        const isCloser =
          firstListIndex !== -1 && i > firstListIndex && i === blocks.length - 1;
        const className = isLead
          ? "brief__p brief__lead"
          : isCloser
            ? "brief__p brief__closer"
            : "brief__p";

        return (
          <p key={i} className={className}>
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

type Block =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] };

function splitBlocks(raw: string): Block[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  let bullets: string[] = [];

  const flushPara = () => {
    const t = para.join(" ").trim();
    if (t) blocks.push({ type: "p", text: t });
    para = [];
  };
  const flushList = () => {
    if (bullets.length) blocks.push({ type: "list", items: bullets });
    bullets = [];
  };

  for (const line of lines) {
    const bullet = line.match(/^\s*[-–—•*]\s+(.+)$/);
    if (bullet) {
      flushPara();
      bullets.push(bullet[1].trim());
      continue;
    }
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara();
  flushList();
  return blocks;
}
