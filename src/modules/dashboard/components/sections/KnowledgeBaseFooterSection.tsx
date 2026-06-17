import { ArrowRightIcon } from "@/lib/icons";
import { knowledgeBaseContent } from "../../constants/knowledgeBaseContent";

export function KnowledgeBaseFooterSection() {
  const { footer } = knowledgeBaseContent;

  return (
    <section className="mt-auto flex flex-col-reverse items-stretch justify-between gap-4 border-t border-neutral-200 bg-surface px-6 py-4 sm:flex-row sm:items-center lg:px-8">
      <button
        type="button"
        className="text-body-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
      >
        {footer.cancelLabel}
      </button>
      <button
        type="button"
        className="btn btn-primary flex items-center justify-center gap-2 px-6 py-3"
      >
        {footer.trainLabel}
        <ArrowRightIcon />
      </button>
    </section>
  );
}
