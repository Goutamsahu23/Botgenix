import type { IconProps } from "./types";

export function LayersIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m12.83 2.18 8.25 4.77a1 1 0 0 1 0 1.73l-8.25 4.77a2 2 0 0 1-2 0L2.58 8.68a1 1 0 0 1 0-1.73l8.25-4.77a2 2 0 0 1 2 0z" />
      <path d="m2.58 12.68 8.25 4.77a2 2 0 0 0 2 0l8.25-4.77" />
      <path d="m2.58 16.68 8.25 4.77a2 2 0 0 0 2 0l8.25-4.77" />
    </svg>
  );
}
