import type { Instrumentation } from "next";

/**
 * Next.js instrumentation (runs once per server process).
 *
 * - `register`: installs the `error_logs` persistence sink used by
 *   `lib/ops/logger` (Node runtime only — Edge stays console-only).
 * - `onRequestError`: records every uncaught server error (Server Component
 *   renders, Route Handlers, Server Actions, proxy/middleware).
 */

/** Framework control-flow throws (redirect, notFound, …) — not failures. */
const IGNORED_DIGEST_PREFIXES = [
  "NEXT_REDIRECT",
  "NEXT_NOT_FOUND",
  "NEXT_HTTP_ERROR_FALLBACK",
  "DYNAMIC_SERVER_USAGE",
  "BAILOUT_TO_CLIENT_SIDE_RENDERING",
];

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }
  const { registerErrorLogSink } = await import("./lib/ops/error-log-sink");
  registerErrorLogSink();
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  try {
    const err = error instanceof Error ? error : new Error(String(error));
    const digest =
      typeof (error as { digest?: unknown })?.digest === "string"
        ? (error as { digest: string }).digest
        : null;

    if (
      digest &&
      IGNORED_DIGEST_PREFIXES.some((prefix) => digest.startsWith(prefix))
    ) {
      return;
    }

    const { persistErrorLogEvent } = await import("./lib/ops/error-log-sink");

    console.error("[ops] request", {
      route: context.routePath,
      method: request.method,
      message: err.message,
      digest,
    });

    await persistErrorLogEvent({
      level: "error",
      source: context.routeType === "action" ? "server_action" : "request",
      scope: `${context.routerKind}:${context.routeType}`,
      message: err.message || err.name || "Unknown request error",
      errorName: err.name,
      stack: err.stack ?? null,
      digest,
      // Route pattern (e.g. /manager/classes/[id]) — avoids storing tokens/ids from the URL.
      route: context.routePath,
      method: request.method,
      metadata: {
        router_kind: context.routerKind,
        route_type: context.routeType,
        render_source: context.renderSource ?? null,
        revalidate_reason: context.revalidateReason ?? null,
      },
    });
  } catch (reportError) {
    console.error("[ops] onRequestError reporting failed", reportError);
  }
};
