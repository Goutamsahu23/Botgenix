type StatCardProps = {
  value: string;
  label: string;
};

export function StatCard({ value, label }: StatCardProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/5 px-6 py-8 text-center backdrop-blur-sm">
      <p className="font-headline text-headline-md text-white lg:text-headline-lg">
        {value}
      </p>
      <p className="mt-2 text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
        {label}
      </p>
    </div>
  );
}
