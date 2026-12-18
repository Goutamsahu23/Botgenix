"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { settingsContent } from "../../constants/settingsContent";

export function SettingsHeaderSection() {
  const { header } = settingsContent;
  const pathname = usePathname();

  return (
    <section className="workspace-page !pb-0">
      <div className="workspace-heading">
        <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
          {header.title}
        </h1>

        <nav
          className="mt-5 flex flex-wrap gap-2"
          aria-label="Settings sections"
        >
          {header.tabs.map((tab) => {
            const isActive =
              pathname === tab.href ||
              (tab.id === "general" && pathname === "/dashboard/settings");

            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                    : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
