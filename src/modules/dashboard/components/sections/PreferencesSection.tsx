"use client";

import { useTheme } from "@wrksz/themes/client";
import { ClockIcon, GlobeIcon, MoonIcon, SlidersIcon } from "@/lib/icons";
import { settingsContent } from "../../constants/settingsContent";
import { SettingsSelect } from "../ui/SettingsSelect";
import { ToggleSwitch } from "../ui/ToggleSwitch";

const preferenceIcons = {
  globe: GlobeIcon,
  clock: ClockIcon,
  moon: MoonIcon,
} as const;

export function PreferencesSection() {
  const { preferences } = settingsContent;
  const { resolvedTheme, setTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-5 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500">
          <SlidersIcon className="size-4" />
        </div>
        <span className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
          {preferences.label}
        </span>
      </div>

      <ul className="divide-y divide-neutral-100">
        {preferences.items.map((item) => {
          const Icon = preferenceIcons[item.icon];

          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${item.iconClassName}`}
                >
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-body-sm font-medium text-neutral-900">
                    {item.title}
                  </p>
                  <p className="text-body-sm text-neutral-400">{item.subtitle}</p>
                </div>
              </div>

              <div className="w-36 shrink-0 sm:w-40">
                {item.type === "select" ? (
                  <SettingsSelect
                    id={item.id}
                    value={item.value}
                    options={item.options}
                  />
                ) : (
                  <ToggleSwitch
                    enabled={darkMode}
                    label={item.title}
                    onChange={(enabled) => setTheme(enabled ? "dark" : "light")}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
