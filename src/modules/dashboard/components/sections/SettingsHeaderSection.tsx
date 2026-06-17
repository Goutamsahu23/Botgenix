"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { settingsContent } from "../../constants/settingsContent";

export function SettingsHeaderSection() {
  const { header } = settingsContent;
  const pathname = usePathname();

  return (
    <section className="border-b border-neutral-200">
      <div className="px-6 pt-6 lg:px-8">
        <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
          {header.title}
        </h1>

        <nav
          className="mt-4 flex gap-6"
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
                className={`border-b-2 pb-3 text-body-md font-medium transition-colors ${
                  isActive
                    ? "border-primary-500 text-primary-500"
                    : "border-transparent text-neutral-500 hover:text-neutral-900"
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
