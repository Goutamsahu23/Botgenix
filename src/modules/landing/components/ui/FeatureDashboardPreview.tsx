export function FeatureDashboardPreview() {
  return (
    <div className="overflow-hidden rounded-xl bg-neutral-900 p-3">
      <div className="mb-2 flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-red-400/80" aria-hidden />
        <span className="size-2 rounded-full bg-amber-400/80" aria-hidden />
        <span className="size-2 rounded-full bg-emerald-400/80" aria-hidden />
      </div>
      <div className="space-y-2 rounded-lg bg-neutral-800/80 p-3">
        <div className="h-2 w-3/5 rounded bg-neutral-700" aria-hidden />
        <div className="h-2 w-full rounded bg-neutral-700/70" aria-hidden />
        <div className="h-2 w-4/5 rounded bg-neutral-700/70" aria-hidden />
        <div className="mt-3 flex gap-2">
          <div className="h-8 flex-1 rounded-md bg-primary-500/30" aria-hidden />
          <div className="h-8 w-16 rounded-md bg-neutral-700" aria-hidden />
        </div>
      </div>
    </div>
  );
}
