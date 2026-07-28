import type { BotStatus } from "../../constants";
import { botStatusLabels, botStatusStyles } from "../../constants";

type StatusBadgeProps = {
  status: BotStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = botStatusStyles[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-label-sm font-semibold uppercase ${styles.text}`}>
      <span className={`size-1.5 rounded-full ${styles.dot}`} aria-hidden />
      {botStatusLabels[status]}
    </span>
  );
}
