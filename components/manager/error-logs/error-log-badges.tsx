import {
  ERROR_LOG_LEVEL_BADGE_CLASSES,
  ERROR_LOG_LEVEL_LABELS,
  ERROR_LOG_SOURCE_LABELS,
  type ErrorLogLevelValue,
  type ErrorLogSourceValue,
} from "@/lib/constants/manager-error-log-display";
import { cn } from "@/lib/utils";

export function ErrorLogLevelBadge({
  level,
  className,
}: {
  level: ErrorLogLevelValue;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-0.5 text-xs font-medium",
        ERROR_LOG_LEVEL_BADGE_CLASSES[level],
        className
      )}
    >
      {ERROR_LOG_LEVEL_LABELS[level]}
    </span>
  );
}

export function ErrorLogSourceBadge({
  source,
  className,
}: {
  source: ErrorLogSourceValue;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground",
        className
      )}
    >
      {ERROR_LOG_SOURCE_LABELS[source]}
    </span>
  );
}
