"use client";

import { useEffect, useRef } from "react";
import { logOpsError } from "@/lib/ops/logger";
import { reportClientErrorAction } from "@/lib/ops/report-client-error-action";

/**
 * Logs an error-boundary error to the console and, for browser-only errors,
 * to the server `error_logs` table.
 *
 * Errors with a `digest` came from the server and were already recorded by
 * `instrumentation.ts` `onRequestError`; reporting them again would only add
 * a redacted duplicate.
 */
export function useReportClientError(
  boundary: string,
  error: Error & { digest?: string }
): void {
  const reported = useRef<unknown>(null);

  useEffect(() => {
    logOpsError(boundary, error, { digest: error.digest });

    if (error.digest || reported.current === error) {
      return;
    }
    reported.current = error;

    void reportClientErrorAction({
      boundary,
      message: error.message || error.name || "Unknown client error",
      name: error.name,
      stack: error.stack ?? null,
      pathname:
        typeof window !== "undefined" ? window.location.pathname : null,
    }).catch(() => {
      // Never let reporting break the error page.
    });
  }, [boundary, error]);
}
