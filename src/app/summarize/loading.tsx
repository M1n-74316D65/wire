import { PageChrome } from "@/components/PageChrome";

export default function SummarizeLoading() {
  return (
    <PageChrome
      theme="system"
      lastUpdated={null}
      showFilters={false}
      title="Summary"
      health={[]}
    >
      <div className="brief-page" aria-busy="true">
        <p className="brief-loading" role="status">
          <span className="brief-loading__dot" aria-hidden="true" />
          <span>Writing summary…</span>
        </p>

        <div className="brief-loading__sheet" aria-hidden="true">
          <div className="brief-loading__eyebrow" />
          <div className="brief-loading__title" />
          <div className="brief-loading__title brief-loading__title--short" />
          <div className="brief-loading__rule" />
          <div className="brief-loading__line" />
          <div className="brief-loading__line brief-loading__line--mid" />
          <div className="brief-loading__bullets">
            <div className="brief-loading__line" />
            <div className="brief-loading__line brief-loading__line--long" />
            <div className="brief-loading__line brief-loading__line--short" />
          </div>
        </div>
      </div>
    </PageChrome>
  );
}
