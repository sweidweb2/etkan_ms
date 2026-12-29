/**
 * Structured ops logging (isomorphic — safe in client components).
 *
 * `logOpsError` / `logOpsWarn` always write to the console. On the Node
 * server they are also forwarded to the registered error-log sink, which
 * persists them to `public.error_logs` (see `lib/ops/error-log-sink.ts`,
 * registered from `instrumentation.ts`). In the browser and in unit tests no
 * sink is registered, so these stay console-only.
 *
 * Prefer `recordManagerAuditLog` for "who changed what" audit events.
 */

import { UNAUTHORIZED_MESSAGE } from "@/lib/auth/permission-checks";
import type {
  ErrorLogLevelValue,
  ErrorLogSourceValue,
} from "@/lib/constants/manager-error-log-display";

export type OpsLogLevel = ErrorLogLevelValue;
export type OpsLogSource = ErrorLogSourceValue;

/** Structured failure handed to the persistence sink. */
export type OpsErrorEvent = {
  level: OpsLogLevel;
  source: OpsLogSource;
  scope: string;
  message: string;
  errorName?: string | null;
  errorCode?: string | null;
  stack?: string | null;
  digest?: string | null;
  route?: string | null;
  method?: string | null;
  statusCode?: number | null;
  userId?: string | null;
  metadata?: Record<string, unknown> | null;
};

/** Optional structured fields for `logOpsError` / `logOpsWarn`. */
export type OpsLogContext = {
  source?: OpsLogSource;
  userId?: string | null;
  route?: string | null;
  method?: string | null;
  statusCode?: number | null;
  digest?: string | null;
  errorCode?: string | null;
};

export type OpsErrorSink = (event: OpsErrorEvent) => void;

const SINK_KEY = Symbol.for("etkan.ops.errorSink");

type GlobalWithSink = typeof globalThis & {
  [SINK_KEY]?: OpsErrorSink;
};

/**
 * Registers the process-wide persistence sink. Stored on `globalThis` so the
 * instrumentation bundle and route bundles share one sink.
 */
export function setOpsErrorSink(sink: OpsErrorSink | null): void {
  const target = globalThis as GlobalWithSink;
  if (sink) {
    target[SINK_KEY] = sink;
  } else {
    delete target[SINK_KEY];
  }
}

function getOpsErrorSink(): OpsErrorSink | undefined {
  if (typeof window !== "undefined") {
    return undefined;
  }
  return (globalThis as GlobalWithSink)[SINK_KEY];
}

function serializeError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    return {
      name: err.name,
      message: err.message,
      ...(err.stack ? { stack: err.stack } : {}),
    };
  }

  if (typeof err === "string") {
    return { message: err };
  }

  return { value: err };
}

function messageFromError(err: unknown): string {
  if (err instanceof Error) {
    return err.message || err.name || "Unknown error";
  }
  if (typeof err === "string") {
    return err || "Unknown error";
  }
  if (err && typeof err === "object" && "message" in err) {
    const message = (err as { message?: unknown }).message;
    if (typeof message === "string" && message) {
      return message;
    }
  }
  try {
    return JSON.stringify(err) ?? "Unknown error";
  } catch {
    return "Unknown error";
  }
}

function codeFromError(err: unknown): string | null {
  if (err && typeof err === "object" && "code" in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === "string" || typeof code === "number") {
      return String(code);
    }
  }
  return null;
}

function digestFromMeta(meta?: Record<string, unknown>): string | null {
  const digest = meta?.digest;
  return typeof digest === "string" && digest ? digest : null;
}

/** Hands an event to the sink. Never throws. */
export function reportOpsEvent(event: OpsErrorEvent): void {
  const sink = getOpsErrorSink();
  if (!sink) {
    return;
  }
  try {
    sink(event);
  } catch (sinkError) {
    console.error("[ops] error-log sink failed", sinkError);
  }
}

export function logOpsError(
  scope: string,
  err: unknown,
  meta?: Record<string, unknown>,
  context?: OpsLogContext
): void {
  console.error(`[ops] ${scope}`, {
    ...serializeError(err),
    ...(meta ?? {}),
  });

  const message = messageFromError(err);
  // Permission denials are expected traffic, not crashes.
  const level: OpsLogLevel =
    message === UNAUTHORIZED_MESSAGE ? "warning" : "error";

  reportOpsEvent({
    level,
    source: context?.source ?? "server",
    scope,
    message,
    errorName: err instanceof Error ? err.name : null,
    errorCode: context?.errorCode ?? codeFromError(err),
    stack: err instanceof Error ? (err.stack ?? null) : null,
    digest: context?.digest ?? digestFromMeta(meta),
    route: context?.route ?? null,
    method: context?.method ?? null,
    statusCode: context?.statusCode ?? null,
    userId: context?.userId ?? null,
    metadata: meta ?? null,
  });
}

export function logOpsWarn(
  scope: string,
  message: string,
  meta?: Record<string, unknown>,
  context?: OpsLogContext
): void {
  console.warn(`[ops] ${scope}`, {
    message,
    ...(meta ?? {}),
  });

  reportOpsEvent({
    level: "warning",
    source: context?.source ?? "server",
    scope,
    message: message || "Warning",
    errorCode: context?.errorCode ?? null,
    digest: context?.digest ?? digestFromMeta(meta),
    route: context?.route ?? null,
    method: context?.method ?? null,
    statusCode: context?.statusCode ?? null,
    userId: context?.userId ?? null,
    metadata: meta ?? null,
  });
}

export function logOpsInfo(
  scope: string,
  message: string,
  meta?: Record<string, unknown>
): void {
  console.info(`[ops] ${scope}`, {
    message,
    ...(meta ?? {}),
  });
}
