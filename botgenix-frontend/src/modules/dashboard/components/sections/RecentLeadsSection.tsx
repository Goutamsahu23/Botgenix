import Link from "next/link";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreVerticalIcon,
  SearchIcon,
} from "@/lib/icons";
import { analyticsContent } from "../../constants/analyticsContent";

export function RecentLeadsSection() {
  const { leads } = analyticsContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface shadow-sm">
      <div className="flex flex-col gap-4 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between lg:p-6">
        <h2 className="font-headline text-title-md text-neutral-900">
          {leads.title}
        </h2>
        <div className="relative w-full sm:max-w-xs">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400">
            <SearchIcon className="size-4" />
          </span>
          <input
            type="search"
            placeholder={leads.searchPlaceholder}
            className="input-search w-full py-2.5"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-neutral-100 text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
              <th className="px-5 py-3 lg:px-6">Lead Name</th>
              <th className="px-5 py-3 lg:px-6">Contact Information</th>
              <th className="px-5 py-3 lg:px-6">Context / Intent</th>
              <th className="px-5 py-3 lg:px-6">Date</th>
              <th className="px-5 py-3 lg:px-6">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {leads.rows.map((lead) => (
              <tr
                key={lead.id}
                className="border-b border-neutral-50 transition-colors hover:bg-neutral-50/50"
              >
                <td className="px-5 py-4 lg:px-6">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-label-sm font-semibold text-white"
                      style={{ backgroundColor: lead.avatarColor }}
                    >
                      {lead.initials}
                    </div>
                    <span className="text-body-sm font-medium text-neutral-900">
                      {lead.name}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-body-sm text-neutral-500 lg:px-6">
                  {lead.email}
                </td>
                <td className="px-5 py-4 lg:px-6">
                  <p className="text-body-sm font-semibold text-neutral-900">
                    {lead.intent}
                  </p>
                  <p className="mt-0.5 text-body-sm text-neutral-400">
                    {lead.context}
                  </p>
                </td>
                <td className="px-5 py-4 text-body-sm text-neutral-500 lg:px-6">
                  {lead.date}
                </td>
                <td className="px-5 py-4 lg:px-6">
                  <button
                    type="button"
                    aria-label={`Actions for ${lead.name}`}
                    className="text-neutral-400 transition-colors hover:text-neutral-600"
                  >
                    <MoreVerticalIcon />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 px-5 py-4 sm:flex-row lg:px-6">
        <p className="text-body-sm text-neutral-400">{leads.showing}</p>
        <div className="flex items-center gap-4">
          <Link
            href={leads.viewAllHref}
            className="text-body-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
          >
            {leads.viewAllLabel}
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              className="flex size-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-50"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              aria-label="Next page"
              className="flex size-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-50"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
