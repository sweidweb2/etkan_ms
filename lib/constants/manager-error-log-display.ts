export const ERROR_LOG_LEVEL_VALUES = ["error", "warning"] as const;

export type ErrorLogLevelValue = (typeof ERROR_LOG_LEVEL_VALUES)[number];

export const ERROR_LOG_LEVEL_LABELS: Record<ErrorLogLevelValue, string> = {
  error: "Error",
  warning: "Warning",
};

export const ERROR_LOG_LEVEL_BADGE_CLASSES: Record<ErrorLogLevelValue, string> =
  {
    error: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    warning: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  };

/** Must match the `error_logs.source` check constraint. */
export const ERROR_LOG_SOURCE_VALUES = [
  "server",
  "server_action",
  "request",
  "database",
  "storage",
  "auth",
  "client",
  "cron",
] as const;

export type ErrorLogSourceValue = (typeof ERROR_LOG_SOURCE_VALUES)[number];

export const ERROR_LOG_SOURCE_LABELS: Record<ErrorLogSourceValue, string> = {
  server: "Server",
  server_action: "Server action",
  request: "Request",
  database: "Database",
  storage: "Storage",
  auth: "Auth",
  client: "Browser",
  cron: "Cron",
};

export function isErrorLogLevel(value: string): value is ErrorLogLevelValue {
  return (ERROR_LOG_LEVEL_VALUES as readonly string[]).includes(value);
}

export function isErrorLogSource(value: string): value is ErrorLogSourceValue {
  return (ERROR_LOG_SOURCE_VALUES as readonly string[]).includes(value);
}
