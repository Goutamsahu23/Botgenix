import Link from "next/link";
import { FilterIcon, PlusIcon } from "@/lib/icons";
import { dashboardContent } from "../../constants/dashboardContent";

export function DashboardHeaderSection() {
  const { greeting, actions } = dashboardContent;

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
          Good morning, {greeting.name}!
        </h1>
        <p className="mt-1 text-body-md text-neutral-500">{greeting.message}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button type="button" className="btn btn-secondary flex items-center gap-2 px-4 py-2.5">
          <FilterIcon />
          {actions.filter.label}
        </button>
        <Link
          href={actions.newChatbot.href}
          className="btn btn-primary flex items-center gap-2 px-4 py-2.5"
        >
          <PlusIcon />
          {actions.newChatbot.label}
        </Link>
      </div>
    </section>
  );
}
