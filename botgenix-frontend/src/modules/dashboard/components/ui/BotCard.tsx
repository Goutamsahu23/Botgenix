import Link from "next/link";
import type { ComponentType } from "react";
import { BarChartIcon, PencilIcon, TrashIcon } from "@/lib/icons";
import type { IconProps } from "@/lib/icons";
import type { BotStatus } from "../../constants";
import { StatusBadge } from "./StatusBadge";

type BotCardProps = {
  name: string;
  status: BotStatus;
  icon: ComponentType<IconProps>;
  iconWrapperClassName: string;
  iconClassName: string;
  stats: readonly { label: string; value: string }[];
  manageHref: string;
  teamAvatars?: number;
  showProgress?: boolean;
  progress?: number;
  progressLabel?: string;
};

export function BotCard({
  name,
  status,
  icon: Icon,
  iconWrapperClassName,
  iconClassName,
  stats,
  manageHref,
  teamAvatars = 0,
  showProgress = false,
  progress = 0,
  progressLabel,
}: BotCardProps) {
  return (
    <article className="flex flex-col rounded-2xl border border-neutral-200/80 bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex size-10 items-center justify-center rounded-xl ${iconWrapperClassName}`}
          >
            <Icon className={iconClassName} />
          </div>
          <div>
            <h3 className="font-headline text-title-sm font-semibold text-neutral-900">
              {name}
            </h3>
            <StatusBadge status={status} />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label={`View analytics for ${name}`}
          >
            <BarChartIcon />
          </button>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label={`Edit ${name}`}
          >
            <PencilIcon />
          </button>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label={`Delete ${name}`}
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-neutral-50 px-3 py-2.5"
          >
            <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
              {stat.label}
            </p>
            <p className="mt-0.5 font-headline text-title-sm font-semibold text-neutral-900">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {showProgress ? (
        <div className="mt-4">
          <div
            className="h-1.5 overflow-hidden rounded-full bg-warning/20"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={progressLabel}
          >
            <div
              className="h-full rounded-full bg-warning"
              style={{ width: `${progress}%` }}
            />
          </div>
          {progressLabel ? (
            <p className="mt-1.5 text-body-sm text-neutral-500">
              {progressLabel}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-3">
        {teamAvatars > 0 ? (
          <div className="flex -space-x-2">
            {Array.from({ length: teamAvatars }).map((_, index) => (
              <div
                key={index}
                className="size-8 rounded-full border-2 border-surface bg-gradient-to-br from-primary-300 to-tertiary-400"
                aria-hidden
                style={{ zIndex: teamAvatars - index }}
              />
            ))}
          </div>
        ) : (
          <span />
        )}
        <Link
          href={manageHref}
          className="btn btn-inverted px-4 py-2 text-body-sm"
        >
          Manage Bot
        </Link>
      </div>
    </article>
  );
}
