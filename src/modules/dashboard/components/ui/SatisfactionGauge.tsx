type SatisfactionGaugeProps = {
  score: string;
  scoreLabel: string;
};

export function SatisfactionGauge({ score, scoreLabel }: SatisfactionGaugeProps) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = 0.96;

  return (
    <div className="relative flex size-36 items-center justify-center">
      <svg className="size-full -rotate-90" viewBox="0 0 128 128">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="10"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#4361EE"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-headline text-headline-sm text-neutral-900">
          {score}
        </span>
        <span className="text-label-sm font-semibold tracking-wider text-neutral-400">
          {scoreLabel}
        </span>
      </div>
    </div>
  );
}
