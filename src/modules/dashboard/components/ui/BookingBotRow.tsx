import Link from "next/link";
import type { ComponentType } from "react";
import type { IconProps } from "@/lib/icons";
import type { BotStatus } from "../../constants";
import { StatusBadge } from "./StatusBadge";

type BookingBotRowProps = {
  name: string;
  description: string;
  status: BotStatus;
  icon: ComponentType<IconProps>;
  iconWrapperClassName: string;
  iconClassName: string;
  lastSync: string;
  settingsHref: string;
};

export function BookingBotRow({
  name,
  description,
  status,
  icon: Icon,
  iconWrapperClassName,
  iconClassName,
  lastSync,
  settingsHref,
}: BookingBotRowProps) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-neutral-200/80 bg-surface p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconWrapperClassName}`}
        >
          <Icon className={iconClassName} />
        </div>
        <div className="min-w-0">
          <h3 className="font-headline text-title-sm font-semibold text-neutral-900">
            {name}
          </h3>
          <p className="mt-1 text-body-sm text-neutral-500">{description}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:justify-end">
        <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
          Last sync:{" "}
          <span className="text-neutral-600 normal-case tracking-normal">
            {lastSync}
          </span>
        </p>
        <StatusBadge status={status} />
        <Link
          href={settingsHref}
          className="btn btn-inverted px-4 py-2 text-body-sm"
        >
          Settings
        </Link>
      </div>
    </article>
  );
}
