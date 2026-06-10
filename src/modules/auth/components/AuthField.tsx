import type { InputHTMLAttributes, ReactNode } from "react";

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: ReactNode;
  hint?: string;
  compact?: boolean;
};

export function AuthField({
  label,
  icon,
  hint,
  compact = false,
  id,
  className,
  ...props
}: AuthFieldProps) {
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={compact ? "space-y-1" : "space-y-2"}>
      <label
        htmlFor={fieldId}
        className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400">
          {icon}
        </span>
        <input
          id={fieldId}
          className={`w-full rounded-xl border border-neutral-200 bg-surface pr-4 pl-9 text-body-md text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-primary-500 focus:ring-2 focus:ring-primary-100 ${compact ? "py-2" : "py-3"} ${className ?? ""}`}
          {...props}
        />
      </div>
      {hint ? (
        <p className={`text-neutral-500 ${compact ? "text-label-sm" : "text-body-sm"}`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
