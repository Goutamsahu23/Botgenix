"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellIcon, HelpCircleIcon } from "@/lib/icons";

const navLinks = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
] as const;

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-neutral-200 bg-neutral-50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Link
            href="/"
            className="font-headline text-title-md font-bold text-neutral-900"
          >
            Botgenix
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {navLinks.map(({ label, href }) => {
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  className={`text-body-md transition-colors ${
                    isActive
                      ? "border-b-2 border-primary-500 pb-0.5 font-medium text-primary-500"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Notifications"
          >
            <BellIcon />
          </button>

          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Help"
          >
            <HelpCircleIcon />
          </button>

          <Link href="/bots/new" className="btn btn-primary px-4 py-2.5">
            Create Bot
          </Link>
        </div>
      </div>
    </header>
  );
}
