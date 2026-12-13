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
        <p className="brief-loading">Writing summary…</p>
        <div className="brief-loading__bar" aria-hidden="true" />
        <div className="brief-loading__bar" aria-hidden="true" />
        <div
          className="brief-loading__bar brief-loading__bar--last"
          aria-hidden="true"
        />
      </div>
    </PageChrome>
  );
}
