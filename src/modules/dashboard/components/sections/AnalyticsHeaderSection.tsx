import { CalendarIcon, DownloadIcon } from "@/lib/icons";
import { analyticsContent } from "../../constants/analyticsContent";

export function AnalyticsHeaderSection() {
  const { header } = analyticsContent;

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
          {header.title}
        </h1>
        <p className="mt-1 text-body-md text-neutral-500">{header.subtitle}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="btn btn-secondary flex items-center gap-2 px-4 py-2.5"
        >
          <CalendarIcon />
          {header.dateRange}
        </button>
        <button
          type="button"
          className="btn btn-outlined flex items-center gap-2 px-4 py-2.5"
        >
          <DownloadIcon />
          {header.exportLabel}
        </button>
      </div>
    </section>
  );
}
