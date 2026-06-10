import type { IconProps } from "./types";

export function SparkleIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 2l1.09 4.36L17.45 7.5l-4.36 1.09L12 13l-1.09-4.41L6.55 7.5l4.36-1.14L12 2zm7 7l.72 2.88L22.6 12l-2.88.72L19 15.6l-.72-2.88L15.4 12l2.88-.72L19 8.4zm-14 0l.72 2.88L8.6 12l-2.88.72L5 15.6l-.72-2.88L1.4 12l2.88-.72L5 8.4z" />
    </svg>
  );
}
