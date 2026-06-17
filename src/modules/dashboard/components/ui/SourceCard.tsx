import { FileTextIcon, GlobeIcon, HelpCircleIcon } from "@/lib/icons";
import type { CuratedSource } from "../../constants/knowledgeBaseContent";

const statusStyles = {
  processed: "bg-emerald-50 text-emerald-600",
  parsing: "bg-primary-50 text-primary-500",
  failed: "bg-red-50 text-red-600",
} as const;

const statusLabels = {
  processed: "PROCESSED",
  parsing: "PARSING...",
  failed: "FAILED",
} as const;

const typeIcons = {
  document: FileTextIcon,
  website: GlobeIcon,
  manual: HelpCircleIcon,
} as const;

type SourceCardProps = {
  source: CuratedSource;
};

export function SourceCard({ source }: SourceCardProps) {
  const Icon = typeIcons[source.type];

  return (
    <article className="flex items-center gap-3 rounded-xl border border-neutral-100 bg-surface p-3 shadow-sm">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-sm font-medium text-neutral-900">
          {source.title}
        </p>
        <p className="mt-0.5 text-label-sm text-neutral-400">{source.meta}</p>
      </div>
      <span
        className={`shrink-0 rounded-md px-2 py-1 text-label-sm font-semibold tracking-wide ${statusStyles[source.status]}`}
      >
        {statusLabels[source.status]}
      </span>
    </article>
  );
}
