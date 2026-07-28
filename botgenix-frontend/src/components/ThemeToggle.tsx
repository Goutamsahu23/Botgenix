"use client";

import { useTheme } from "@wrksz/themes/client";
import { MoonIcon, SunIcon } from "@/lib/icons";

type ThemeToggleProps = {
  className?: string;
};

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={dark ? "Use light mode" : "Use dark mode"}
      title={dark ? "Use light mode" : "Use dark mode"}
      className={`grid size-9 place-items-center rounded-lg border border-neutral-200 bg-surface text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 ${className}`}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
    </button>
  );
}
