"use server";

import { getSessionUser } from "@/lib/auth/session";
import { reportOpsEvent } from "@/lib/ops/logger";
import { getClientIp } from "@/lib/rate-limit/client-ip";
import { consumeRateLimit } from "@/lib/rate-limit/memory-store";

/**
 * Receives browser-side render errors from `error.tsx` boundaries and
 * forwards them to the ops error log. Public by nature (any visitor can hit
 * an error page), so input is size-capped and rate-limited per IP.
 */

const MAX_REPORTS_PER_MINUTE = 20;

export type ClientErrorReport = {
  boundary: string;
  message: string;
  name?: string | null;
  stack?: string | null;
  pathname?: string | null;
};

function clip(value: unknown, max: number): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export async function reportClientErrorAction(
  report: ClientErrorReport
): Promise<void> {
  try {
    if (!report || typeof report !== "object") {
      return;
    }

    const ip = await getClientIp();
    if (
      !consumeRateLimit(`client-error:${ip}`, MAX_REPORTS_PER_MINUTE, 60_000)
        .allowed
    ) {
      return;
    }

    const message = clip(report.message, 2_000);
    if (!message) {
      return;
    }

    let userId: string | null = null;
    try {
      userId = (await getSessionUser())?.id ?? null;
    } catch {
      userId = null;
    }

    // Path only — strip query strings (tokens, search terms).
    const pathname = clip(report.pathname, 500)?.split("?")[0] ?? null;

    reportOpsEvent({
      level: "error",
      source: "client",
      scope: `client:${clip(report.boundary, 100) ?? "unknown"}`,
      message,
      errorName: clip(report.name, 200),
      stack: clip(report.stack, 8_000),
      route: pathname,
      userId,
    });
  } catch {
    // Reporting must never surface errors to the visitor.
  }
}
