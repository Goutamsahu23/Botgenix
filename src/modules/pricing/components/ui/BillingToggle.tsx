"use client";

type BillingToggleProps = {
  isAnnual: boolean;
  onChange: (isAnnual: boolean) => void;
  monthlyLabel: string;
  annualLabel: string;
  discountLabel: string;
};

export function BillingToggle({
  isAnnual,
  onChange,
  monthlyLabel,
  annualLabel,
  discountLabel,
}: BillingToggleProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`text-body-md font-medium transition-colors ${
          !isAnnual ? "text-neutral-900" : "text-neutral-400"
        }`}
      >
        {monthlyLabel}
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={isAnnual}
        aria-label="Toggle annual billing"
        onClick={() => onChange(!isAnnual)}
        className={`relative h-7 w-12 rounded-full transition-colors ${
          isAnnual ? "bg-primary-500" : "bg-neutral-200"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform ${
            isAnnual ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`text-body-md font-medium transition-colors ${
            isAnnual ? "text-neutral-900" : "text-neutral-400"
          }`}
        >
          {annualLabel}
        </button>
        <span className="rounded-full bg-secondary-50 px-2 py-0.5 text-label-sm font-semibold text-secondary-600">
          {discountLabel}
        </span>
      </div>
    </div>
  );
}
