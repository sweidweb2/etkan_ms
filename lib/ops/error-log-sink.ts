import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  isErrorLogLevel,
  isErrorLogSource,
} from "@/lib/constants/manager-error-log-display";
import { setOpsErrorSink, type OpsErrorEvent } from "@/lib/ops/logger";
import type { Database, Json } from "@/types/supabase";

/**
 * Persists ops errors/warnings to `public.error_logs`.
 *
 * - Uses its own plain service-role client (no logging fetch) so a failed
 *   insert can never recurse back into the logger.
 * - Never throws; insert failures go to `console.error` only.
 * - Redacts secret-looking metadata keys and truncates large fields.
 * - Dedupes identical events in a short window and caps volume per minute
 *   so a crash loop cannot flood the table.
 */

const LIMITS = {
  scope: 200,
  message: 2_000,
  errorName: 200,
  errorCode: 100,
  stack: 8_000,
  digest: 200,
  route: 500,
  method: 16,
  metadataBytes: 8_000,
} as const;

export const ERROR_LOG_DEDUPE_WINDOW_MS = 30_000;
export const ERROR_LOG_MAX_EVENTS_PER_MINUTE = 120;

const REDACTED = "[redacted]";
const SECRET_KEY_PATTERN =
  /pass(word)?|secret|token|authorization|cookie|api[_-]?key|service[_-]?role|signature|otp|credential/i;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ErrorLogInsert = Database["public"]["Tables"]["error_logs"]["Insert"];

function truncate(value: string | null | undefined, max: number) {
  if (value == null) {
    return null;
  }
  const trimmed = String(value);
  if (!trimmed) {
    return null;
  }
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

/** JSON-safe, redacted, size-capped copy of arbitrary metadata. */
export function sanitizeErrorLogMetadata(
  metadata: Record<string, unknown> | null | undefined
): Json | null {
  if (!metadata || Object.keys(metadata).length === 0) {
    return null;
  }

  const seen = new WeakSet<object>();
  let serialized: string;
  try {
    serialized = JSON.stringify(metadata, (key, value: unknown) => {
      if (key && SECRET_KEY_PATTERN.test(key)) {
        return REDACTED;
      }
      if (typeof value === "bigint") {
        return value.toString();
      }
      if (value instanceof Error) {
        return { name: value.name, message: value.message };
      }
      if (value && typeof value === "object") {
        if (seen.has(value)) {
          return "[circular]";
        }
        seen.add(value);
      }
      if (typeof value === "string" && value.length > 2_000) {
        return `${value.slice(0, 1_999)}…`;
      }
      return value;
    });
  } catch {
    return { note: "metadata not serializable" };
  }

  if (!serialized || serialized === "{}") {
    return null;
  }

  if (serialized.length > LIMITS.metadataBytes) {
    return {
      truncated: true,
      preview: `${serialized.slice(0, LIMITS.metadataBytes - 1)}…`,
    };
  }

  return JSON.parse(serialized) as Json;
}

/** Pure mapping from an ops event to an `error_logs` insert row. */
export function buildErrorLogInsert(event: OpsErrorEvent): ErrorLogInsert {
  const userId =
    event.userId && UUID_PATTERN.test(event.userId) ? event.userId : null;
  const statusCode =
    typeof event.statusCode === "number" && Number.isInteger(event.statusCode)
      ? event.statusCode
      : null;

  return {
    level: isErrorLogLevel(event.level) ? event.level : "error",
    source: isErrorLogSource(event.source) ? event.source : "server",
    scope: truncate(event.scope, LIMITS.scope) ?? "unknown",
    message: truncate(event.message, LIMITS.message) ?? "Unknown error",
    error_name: truncate(event.errorName, LIMITS.errorName),
    error_code: truncate(event.errorCode, LIMITS.errorCode),
    stack: truncate(event.stack, LIMITS.stack),
    digest: truncate(event.digest, LIMITS.digest),
    route: truncate(event.route, LIMITS.route),
    method: truncate(event.method?.toUpperCase(), LIMITS.method),
    status_code: statusCode,
    user_id: userId,
    metadata: sanitizeErrorLogMetadata(event.metadata),
  };
}

type ThrottleState = {
  lastSeenByFingerprint: Map<string, number>;
  windowStartedAt: number;
  windowCount: number;
  droppedInWindow: number;
};

const throttle: ThrottleState = {
  lastSeenByFingerprint: new Map(),
  windowStartedAt: 0,
  windowCount: 0,
  droppedInWindow: 0,
};

function fingerprint(row: ErrorLogInsert): string {
  return [row.level, row.source, row.scope, row.message, row.route ?? ""].join(
    "|"
  );
}

/**
 * Returns true when the event should be written.
 * Exported for unit tests.
 */
export function shouldPersistErrorLog(
  row: ErrorLogInsert,
  now: number = Date.now()
): boolean {
  if (now - throttle.windowStartedAt >= 60_000) {
    if (throttle.droppedInWindow > 0) {
      console.warn(
        `[ops] error-log sink dropped ${throttle.droppedInWindow} event(s) over the per-minute cap`
      );
    }
    throttle.windowStartedAt = now;
    throttle.windowCount = 0;
    throttle.droppedInWindow = 0;
    // Bound the dedupe map.
    for (const [key, seenAt] of throttle.lastSeenByFingerprint) {
      if (now - seenAt >= ERROR_LOG_DEDUPE_WINDOW_MS) {
        throttle.lastSeenByFingerprint.delete(key);
      }
    }
  }

  const key = fingerprint(row);
  const lastSeen = throttle.lastSeenByFingerprint.get(key);
  if (lastSeen !== undefined && now - lastSeen < ERROR_LOG_DEDUPE_WINDOW_MS) {
    return false;
  }

  if (throttle.windowCount >= ERROR_LOG_MAX_EVENTS_PER_MINUTE) {
    throttle.droppedInWindow += 1;
    return false;
  }

  throttle.lastSeenByFingerprint.set(key, now);
  throttle.windowCount += 1;
  return true;
}

export function __resetErrorLogSinkStateForTests(): void {
  throttle.lastSeenByFingerprint.clear();
  throttle.windowStartedAt = 0;
  throttle.windowCount = 0;
  throttle.droppedInWindow = 0;
  sinkClient = undefined;
}

let sinkClient: SupabaseClient<Database> | null | undefined;

function getSinkClient(): SupabaseClient<Database> | null {
  if (sinkClient !== undefined) {
    return sinkClient;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    sinkClient = null;
    return sinkClient;
  }
  sinkClient = createClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return sinkClient;
}

/** Writes one event to `error_logs`. Never throws. */
export async function persistErrorLogEvent(event: OpsErrorEvent): Promise<void> {
  let row: ErrorLogInsert;
  try {
    row = buildErrorLogInsert(event);
  } catch (error) {
    console.error("[ops] error-log sink could not build row", error);
    return;
  }

  if (!shouldPersistErrorLog(row)) {
    return;
  }

  const client = getSinkClient();
  if (!client) {
    return;
  }

  try {
    const { error } = await client.from("error_logs").insert(row);
    if (error) {
      console.error("[ops] error-log insert failed", error.message);
    }
  } catch (error) {
    console.error("[ops] error-log insert threw", error);
  }
}

/** Fire-and-forget sink used by `lib/ops/logger`. */
function errorLogSink(event: OpsErrorEvent): void {
  void persistErrorLogEvent(event);
}

/** Called once per Node process from `instrumentation.ts`. */
export function registerErrorLogSink(): void {
  setOpsErrorSink(errorLogSink);
}
