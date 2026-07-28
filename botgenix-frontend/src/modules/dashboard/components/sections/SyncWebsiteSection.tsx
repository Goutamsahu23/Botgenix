import { GlobeIcon, InfoIcon, LinkIcon } from "@/lib/icons";
import { knowledgeBaseContent } from "../../constants/knowledgeBaseContent";

export function SyncWebsiteSection() {
  const { syncWebsite } = knowledgeBaseContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
          <GlobeIcon className="size-4" />
        </div>
        <h2 className="font-headline text-title-md text-neutral-900">
          {syncWebsite.title}
        </h2>
      </div>

      <label className="text-body-sm font-medium text-neutral-700">
        {syncWebsite.urlLabel}
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400">
            <LinkIcon className="size-4" />
          </span>
          <input
            type="url"
            className="input pl-10"
            placeholder={syncWebsite.urlPlaceholder}
          />
        </div>
        <button type="button" className="btn btn-inverted shrink-0 px-6 py-2.5">
          {syncWebsite.fetchLabel}
        </button>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-body-sm text-neutral-400">
        <InfoIcon />
        {syncWebsite.hint}
      </p>
    </section>
  );
}
