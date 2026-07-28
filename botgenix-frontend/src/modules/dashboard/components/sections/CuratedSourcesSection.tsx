import { knowledgeBaseContent } from "../../constants/knowledgeBaseContent";
import { KnowledgeInsightCard } from "../ui/KnowledgeInsightCard";
import { SourceCard } from "../ui/SourceCard";

export function CuratedSourcesSection() {
  const { curatedSources, insight } = knowledgeBaseContent;
  const totalCount = curatedSources.sources.length + 1;

  return (
    <aside className="flex flex-col gap-4">
      <section className="rounded-2xl bg-neutral-100 p-4 lg:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-headline text-title-sm text-neutral-900">
            {curatedSources.title}
          </h2>
          <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-label-sm font-semibold tracking-wide text-neutral-600">
            {totalCount} {curatedSources.totalLabel}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {curatedSources.sources.map((source) => (
            <SourceCard key={source.id} source={source} />
          ))}
        </div>
      </section>

      <KnowledgeInsightCard
        label={insight.label}
        description={insight.description}
      />
    </aside>
  );
}
