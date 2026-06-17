import { SparkleIcon } from "@/lib/icons";

type KnowledgeInsightCardProps = {
  label: string;
  description: string;
};

export function KnowledgeInsightCard({
  label,
  description,
}: KnowledgeInsightCardProps) {
  return (
    <article className="rounded-2xl bg-tertiary-500 p-5 text-white shadow-sm">
      <div className="flex items-center gap-1.5">
        <SparkleIcon className="text-white/90" />
        <span className="text-label-sm font-semibold tracking-wider uppercase">
          {label}
        </span>
      </div>
      <p className="mt-3 text-body-sm leading-relaxed text-white/90">
        {description}
      </p>
    </article>
  );
}
