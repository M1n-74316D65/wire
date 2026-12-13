import { PageChrome } from "@/components/PageChrome";

export default function BriefLoading() {
  return (
    <PageChrome
      theme="system"
      lastUpdated={null}
      activeNav="brief"
      showFilters={false}
      title="Daily brief"
      health={[]}
    >
      <div className="brief-page" aria-busy="true">
        <p className="brief-loading">Writing daily brief…</p>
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
