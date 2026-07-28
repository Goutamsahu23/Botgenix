import { customizationContent } from "../../constants/customizationContent";

export function CustomizationHeaderSection() {
  const { header } = customizationContent;

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
          {header.title}
        </h1>
        <p className="mt-1 text-body-md text-neutral-500">{header.subtitle}</p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          className="text-body-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
        >
          {header.actions.discard}
        </button>
        <button type="button" className="btn btn-primary px-5 py-2.5">
          {header.actions.save}
        </button>
      </div>
    </section>
  );
}
