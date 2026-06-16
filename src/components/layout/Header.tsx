"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellIcon, HelpCircleIcon, SearchIcon } from "@/lib/icons";

const marketingNavLinks = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
] as const;

const appNavLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
] as const;

type HeaderProps = {
  /** When true, header spans the content column only (dashboard layout). */
  inset?: boolean;
};

export function Header({ inset = false }: HeaderProps) {
  const pathname = usePathname();
  const isAppShell = inset || pathname.startsWith("/dashboard");

  const navLinks = isAppShell ? appNavLinks : marketingNavLinks;

  return (
    <header
      className={`shrink-0 border-b border-neutral-200 ${
        inset ? "bg-surface" : "bg-neutral-50"
      }`}
    >
      <div
        className={`flex h-16 items-center justify-between gap-8 px-6 ${
          inset ? "w-full" : "mx-auto max-w-7xl lg:px-8"
        }`}
      >
        <div className="flex items-center gap-10">
          <Link
            href={isAppShell ? "/dashboard" : "/"}
            className="font-headline text-title-md font-bold text-neutral-900"
          >
            Botgenix
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {navLinks.map(({ label, href }) => {
              const isActive =
                pathname === href ||
                pathname.startsWith(`${href}/`) ||
                (!isAppShell && pathname === "/" && href === "/features");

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

        <div className="flex flex-1 items-center justify-end gap-4">
          {isAppShell ? (
            <>
              <label className="relative hidden max-w-xs flex-1 sm:block">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400" />
                <input
                  type="search"
                  placeholder="Find a bot..."
                  className="input-search w-full py-2 text-body-sm"
                />
              </label>

              <button
                type="button"
                className="flex size-9 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Notifications"
              >
                <BellIcon />
              </button>

              <div
                className="size-9 shrink-0 rounded-full bg-gradient-to-br from-primary-400 to-tertiary-500"
                aria-label="User profile"
                role="img"
              />
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </header>
  );
}
