export function RecommendationDashboardPreview() {
  return (
    <div className="overflow-hidden rounded-xl bg-neutral-900 p-4">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="h-2 w-16 rounded bg-neutral-700" aria-hidden />
          <div className="h-6 w-20 rounded bg-white/90" aria-hidden />
        </div>
        <div
          className="relative size-14 rounded-full border-4 border-secondary-400/30"
          aria-hidden
        >
          <div className="absolute inset-1 rounded-full border-4 border-secondary-400 border-r-transparent border-b-transparent" />
        </div>
      </div>
      <div className="flex h-24 items-end gap-1.5">
        {[40, 65, 45, 80, 55, 90, 70].map((height, index) => (
          <div
            key={index}
            className="flex-1 rounded-t bg-gradient-to-t from-primary-500 to-secondary-400"
            style={{ height: `${height}%` }}
            aria-hidden
          />
        ))}
      </div>
    </div>
  );
}
