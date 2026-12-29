import {
  reportOpsEvent,
  type OpsLogLevel,
  type OpsLogSource,
} from "@/lib/ops/logger";

/**
 * `fetch` wrapper for server-side Supabase clients. Reports failed
 * PostgREST / Storage / Auth calls to the ops error log without changing
 * the response the caller sees. This captures DB failures even when a
 * service maps them to a `{ success: false }` result instead of throwing.
 */

export type SupabaseFailureClassification = {
  level: OpsLogLevel;
  source: OpsLogSource;
  scope: string;
};

type SupabaseErrorBody = {
  code?: unknown;
  message?: unknown;
  msg?: unknown;
  error?: unknown;
  error_description?: unknown;
  details?: unknown;
  hint?: unknown;
};

/** Normal "no row" / "not found" / range answers — not failures. */
const IGNORED_STATUSES = new Set([401, 404, 406, 416]);
/** PostgREST: `.single()` matched no rows. */
const IGNORED_POSTGREST_CODES = new Set(["PGRST116"]);
/** Never report failures on the error log table itself (no recursion). */
const SELF_TABLE_PATH = "/rest/v1/error_logs";

function parsePathname(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url.split("?")[0] ?? url;
  }
}

function scopeForPath(pathname: string): {
  source: OpsLogSource;
  scope: string;
} {
  const rest = pathname.match(/\/rest\/v1\/(rpc\/[^/]+|[^/]+)/);
  if (rest) {
    return { source: "database", scope: `supabase:rest/${rest[1]}` };
  }
  const storage = pathname.match(/\/storage\/v1\/([^/]+)(?:\/([^/]+))?/);
  if (storage) {
    const op = storage[2] && storage[1] === "object" ? `${storage[1]}/${storage[2]}` : storage[1];
    return { source: "storage", scope: `supabase:storage/${op}` };
  }
  const auth = pathname.match(/\/auth\/v1\/([^/]+)(?:\/([^/]+))?/);
  if (auth) {
    const op = auth[2] && auth[1] === "admin" ? `admin/${auth[2]}` : auth[1];
    return { source: "auth", scope: `supabase:auth/${op}` };
  }
  return { source: "database", scope: "supabase:other" };
}

/**
 * Decides whether a Supabase HTTP response is a reportable failure.
 * Returns null when it is a success or an expected outcome.
 */
export function classifySupabaseFailure(
  url: string,
  status: number,
  postgrestCode?: string | null
): SupabaseFailureClassification | null {
  if (status < 400) {
    return null;
  }

  const pathname = parsePathname(url);
  if (pathname.includes(SELF_TABLE_PATH)) {
    return null;
  }

  const { source, scope } = scopeForPath(pathname);

  if (status >= 500) {
    return { level: "error", source, scope };
  }

  // Auth 4xx = bad credentials, expired sessions, duplicate signups: user-level.
  if (source === "auth") {
    return null;
  }

  if (IGNORED_STATUSES.has(status)) {
    return null;
  }

  if (postgrestCode && IGNORED_POSTGREST_CODES.has(postgrestCode)) {
    return null;
  }

  return { level: "warning", source, scope };
}

function asString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  if (typeof value === "number") {
    return String(value);
  }
  return null;
}

function parseErrorBody(text: string): SupabaseErrorBody | null {
  if (!text) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed && typeof parsed === "object"
      ? (parsed as SupabaseErrorBody)
      : null;
  } catch {
    return { message: text.slice(0, 500) };
  }
}

function resolveRequestTarget(
  input: RequestInfo | URL,
  init?: RequestInit
): { url: string; method: string } {
  if (typeof input === "string") {
    return { url: input, method: (init?.method ?? "GET").toUpperCase() };
  }
  if (input instanceof URL) {
    return {
      url: input.toString(),
      method: (init?.method ?? "GET").toUpperCase(),
    };
  }
  return {
    url: input.url,
    method: (init?.method ?? input.method ?? "GET").toUpperCase(),
  };
}

async function reportFailedResponse(
  url: string,
  method: string,
  response: Response
): Promise<void> {
  let body: SupabaseErrorBody | null = null;
  try {
    body = parseErrorBody(await response.text());
  } catch {
    body = null;
  }

  const code = asString(body?.code);
  const classification = classifySupabaseFailure(url, response.status, code);
  if (!classification) {
    return;
  }

  const message =
    asString(body?.message) ??
    asString(body?.msg) ??
    asString(body?.error_description) ??
    asString(body?.error) ??
    `Supabase request failed with HTTP ${response.status}`;

  const pathname = parsePathname(url);
  const details = asString(body?.details);
  const hint = asString(body?.hint);

  console.error(`[ops] ${classification.scope}`, {
    status: response.status,
    method,
    code,
    message,
  });

  reportOpsEvent({
    level: classification.level,
    source: classification.source,
    scope: classification.scope,
    message,
    errorName: "SupabaseError",
    errorCode: code,
    route: pathname,
    method,
    statusCode: response.status,
    metadata: {
      ...(details ? { details } : {}),
      ...(hint ? { hint } : {}),
    },
  });
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

export const supabaseLoggingFetch: typeof fetch = async (input, init) => {
  const { url, method } = resolveRequestTarget(input, init);

  let response: Response;
  try {
    response = await fetch(input, init);
  } catch (error) {
    const pathname = parsePathname(url);
    if (!isAbortError(error) && !pathname.includes(SELF_TABLE_PATH)) {
      const { source, scope } = scopeForPath(pathname);
      console.error(`[ops] ${scope}`, error);
      reportOpsEvent({
        level: "error",
        source,
        scope,
        message:
          error instanceof Error
            ? `Network error: ${error.message}`
            : "Network error calling Supabase",
        errorName: error instanceof Error ? error.name : null,
        stack: error instanceof Error ? (error.stack ?? null) : null,
        route: pathname,
        method,
      });
    }
    throw error;
  }

  if (!response.ok && response.status >= 400) {
    // Read a clone in the background; the caller gets the untouched original.
    let clone: Response | null = null;
    try {
      clone = response.clone();
    } catch {
      clone = null;
    }
    if (clone) {
      void reportFailedResponse(url, method, clone).catch(() => {});
    }
  }

  return response;
};
