type StepCardProps = {
  step: number;
  title: string;
  description: string;
};

export function StepCard({ step, title, description }: StepCardProps) {
  return (
    <article className="relative pt-2">
      <span
        className="pointer-events-none absolute top-0 left-0 -translate-y-[30%] font-headline text-[5rem] leading-none font-bold text-neutral-100 select-none sm:text-[6rem]"
        aria-hidden
      >
        {step}
      </span>

      <div className="relative pl-6 sm:pl-8">
        <h3 className="font-headline text-title-lg text-neutral-900">{title}</h3>
        <p className="mt-3 max-w-sm text-body-md leading-relaxed text-neutral-500">
          {description}
        </p>
      </div>
    </article>
  );
}
