"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, PlusIcon } from "@/lib/icons";
import { sidebarContent } from "../../constants/sidebarContent";
import { sidebarIcons } from "../iconMaps";

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-dvh w-60 shrink-0 flex-col border-r border-neutral-200 bg-surface px-4 py-6">
      <div className="flex items-center gap-2.5 px-2">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary-500">
          <HomeIcon className="text-white" />
        </div>
        <div>
          <p className="font-headline text-title-sm font-bold text-neutral-900">
            {sidebarContent.workspace.name}
          </p>
          <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
            {sidebarContent.workspace.tagline}
          </p>
        </div>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Dashboard">
        {sidebarContent.nav.map(({ id, label, href, icon }) => {
          const Icon = sidebarIcons[icon];
          const isActive =
            pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={id}
              href={href}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-body-md font-medium transition-colors ${
                isActive
                  ? "bg-primary-50 text-primary-500"
                  : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
              }`}
            >
              <Icon className={isActive ? "text-primary-500" : undefined} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4 pt-6">
        <Link
          href={sidebarContent.newChatbot.href}
          className="btn btn-primary flex w-full items-center justify-center gap-2 py-2.5"
        >
          <PlusIcon />
          {sidebarContent.newChatbot.label}
        </Link>

        <div className="space-y-1 border-t border-neutral-100 pt-4">
          {sidebarContent.footerNav.map(({ label, href, icon }) => {
            const Icon = sidebarIcons[icon];
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-body-sm text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
              >
                <Icon />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
