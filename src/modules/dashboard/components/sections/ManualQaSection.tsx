import { HelpCircleIcon, PlusIcon } from "@/lib/icons";
import { knowledgeBaseContent } from "../../constants/knowledgeBaseContent";
import { FaqPairCard } from "../ui/FaqPairCard";

export function ManualQaSection() {
  const { manualQa, exampleFaq } = knowledgeBaseContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
          <HelpCircleIcon className="size-4" />
        </div>
        <h2 className="font-headline text-title-md text-neutral-900">
          {manualQa.title}
        </h2>
      </div>

      <FaqPairCard
        question={exampleFaq.question}
        answer={exampleFaq.answer}
      />

      <div className="mt-4 rounded-xl border-2 border-dashed border-neutral-200 p-3">
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-body-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
        >
          <PlusIcon className="size-4" />
          {manualQa.addLabel}
        </button>
      </div>
    </section>
  );
}
