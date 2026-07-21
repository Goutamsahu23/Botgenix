"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BellIcon, SearchIcon } from "@/lib/icons";

const marketingNavLinks = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Pricing", href: "/#pricing" },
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
  const [menuOpen, setMenuOpen] = useState(false);
  const isAppShell = inset || pathname.startsWith("/dashboard");

  const navLinks = isAppShell ? appNavLinks : marketingNavLinks;

  return (
    <header
      className={`shrink-0 ${
        inset
          ? "border-b border-neutral-200 bg-surface"
          : "sticky top-0 z-50 border-b border-neutral-200/70 bg-surface/85 backdrop-blur-xl"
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
            className="flex items-center gap-2.5 font-headline text-title-md font-bold text-neutral-900"
          >
            {!isAppShell && (
              <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-primary-500 to-tertiary-500 text-xs text-white shadow-md shadow-primary-500/20">
                B
              </span>
            )}
            Botgenix
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {navLinks.map(({ label, href }) => {
              const isActive =
                pathname === href ||
                pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  className={`text-sm font-medium transition-colors ${
                    isActive
                      ? "text-primary-500"
                      : "text-neutral-600 hover:text-neutral-950"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-4">
          <ThemeToggle />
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
              <div className="hidden items-center gap-3 sm:flex">
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:text-neutral-950"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-primary-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-primary-500/20 transition hover:-translate-y-0.5 hover:bg-primary-600 hover:shadow-lg"
                >
                  Start free
                </Link>
              </div>
              <button
                type="button"
                className="grid size-10 place-items-center rounded-xl border border-neutral-200 text-neutral-700 transition hover:border-primary-200 hover:bg-primary-50 lg:hidden"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span className="flex w-4 flex-col gap-1">
                  <i className={`h-0.5 w-4 bg-current transition ${menuOpen ? "translate-y-1.5 rotate-45" : ""}`} />
                  <i className={`h-0.5 w-4 bg-current transition ${menuOpen ? "opacity-0" : ""}`} />
                  <i className={`h-0.5 w-4 bg-current transition ${menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`} />
                </span>
              </button>
            </>
          )}
        </div>
      </div>
      {!isAppShell && menuOpen && (
        <div className="border-t border-neutral-200 bg-surface px-6 py-5 shadow-lg lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1" aria-label="Mobile">
            {marketingNavLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-primary-500"
              >
                {label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-4 sm:hidden">
              <Link href="/login" className="grid min-h-11 place-items-center rounded-full border border-neutral-200 text-sm font-bold text-neutral-700">Log in</Link>
              <Link href="/signup" className="grid min-h-11 place-items-center rounded-full bg-primary-500 text-sm font-bold text-white">Start free</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
