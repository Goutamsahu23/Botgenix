type Step = {
  id: string;
  label: string;
  number: number;
};

type ProgressStepperProps = {
  steps: readonly Step[];
  activeStepId: string;
};

export function ProgressStepper({ steps, activeStepId }: ProgressStepperProps) {
  const activeIndex = steps.findIndex((step) => step.id === activeStepId);

  return (
    <ol className="flex items-center gap-2 sm:gap-4" aria-label="Setup progress">
      {steps.map((step, index) => {
        const isActive = step.id === activeStepId;
        const isComplete = index < activeIndex;

        return (
          <li key={step.id} className="flex items-center gap-2">
            <div
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-label-sm font-bold ${
                isActive || isComplete
                  ? "bg-primary-500 text-white"
                  : "bg-neutral-200 text-neutral-500"
              }`}
            >
              {step.number}
            </div>
            <span
              className={`hidden text-label-sm font-semibold tracking-wider uppercase sm:inline ${
                isActive ? "text-primary-500" : "text-neutral-400"
              }`}
            >
              {step.label}
            </span>
            {index < steps.length - 1 ? (
              <span
                className="mx-1 hidden h-px w-6 bg-neutral-200 sm:block"
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
