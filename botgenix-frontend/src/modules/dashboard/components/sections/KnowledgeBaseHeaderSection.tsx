import { knowledgeBaseContent } from "../../constants/knowledgeBaseContent";
import { ProgressStepper } from "../ui/ProgressStepper";

export function KnowledgeBaseHeaderSection() {
  const { header, steps } = knowledgeBaseContent;

  return (
    <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
          {header.title}
        </h1>
        <p className="mt-1 max-w-xl text-body-md text-neutral-500">
          {header.subtitle}
        </p>
      </div>
      <ProgressStepper steps={steps} activeStepId="knowledge" />
    </section>
  );
}
