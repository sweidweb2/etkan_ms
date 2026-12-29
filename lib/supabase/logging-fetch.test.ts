import { afterEach, describe, expect, it, vi } from "vitest";
import { setOpsErrorSink, type OpsErrorEvent } from "@/lib/ops/logger";
import {
  classifySupabaseFailure,
  supabaseLoggingFetch,
} from "@/lib/supabase/logging-fetch";

const BASE = "https://api.example.org";

describe("classifySupabaseFailure", () => {
  it("ignores successful responses", () => {
    expect(classifySupabaseFailure(`${BASE}/rest/v1/students`, 200)).toBeNull();
  });

  it("reports 5xx as errors with a table scope", () => {
    expect(
      classifySupabaseFailure(`${BASE}/rest/v1/students?select=*`, 500)
    ).toEqual({
      level: "error",
      source: "database",
      scope: "supabase:rest/students",
    });
  });

  it("reports RPC failures with the function name", () => {
    expect(
      classifySupabaseFailure(`${BASE}/rest/v1/rpc/waive_semester_drop_refund`, 400)
    ).toEqual({
      level: "warning",
      source: "database",
      scope: "supabase:rest/rpc/waive_semester_drop_refund",
    });
  });

  it("treats not-found and single-row misses as expected", () => {
    expect(classifySupabaseFailure(`${BASE}/rest/v1/students`, 404)).toBeNull();
    expect(classifySupabaseFailure(`${BASE}/rest/v1/students`, 406)).toBeNull();
    expect(
      classifySupabaseFailure(`${BASE}/rest/v1/students`, 400, "PGRST116")
    ).toBeNull();
  });

  it("skips auth 4xx (bad credentials, expired sessions) but keeps auth 5xx", () => {
    expect(classifySupabaseFailure(`${BASE}/auth/v1/token`, 400)).toBeNull();
    expect(classifySupabaseFailure(`${BASE}/auth/v1/user`, 403)).toBeNull();
    expect(classifySupabaseFailure(`${BASE}/auth/v1/admin/users`, 500)).toEqual(
      { level: "error", source: "auth", scope: "supabase:auth/admin/users" }
    );
  });

  it("scopes storage failures by operation", () => {
    expect(
      classifySupabaseFailure(`${BASE}/storage/v1/object/sign/bucket/a.png`, 400)
    ).toEqual({
      level: "warning",
      source: "storage",
      scope: "supabase:storage/object/sign",
    });
  });

  it("never reports failures on the error_logs table itself", () => {
    expect(classifySupabaseFailure(`${BASE}/rest/v1/error_logs`, 500)).toBeNull();
  });
});

describe("supabaseLoggingFetch", () => {
  afterEach(() => {
    setOpsErrorSink(null);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns the original response and reports the PostgREST error body", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const events: OpsErrorEvent[] = [];
    setOpsErrorSink((event) => events.push(event));
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              code: "23505",
              message: "duplicate key value violates unique constraint",
              details: "Key (email)=(x) already exists.",
            }),
            { status: 409, headers: { "content-type": "application/json" } }
          )
      )
    );

    const response = await supabaseLoggingFetch(
      `${BASE}/rest/v1/profiles?id=eq.1`,
      { method: "POST" }
    );

    expect(response.status).toBe(409);
    // Caller can still read the body.
    await expect(response.json()).resolves.toMatchObject({ code: "23505" });

    await vi.waitFor(() => expect(events).toHaveLength(1));
    expect(events[0]).toMatchObject({
      level: "warning",
      source: "database",
      scope: "supabase:rest/profiles",
      message: "duplicate key value violates unique constraint",
      errorCode: "23505",
      statusCode: 409,
      method: "POST",
      route: "/rest/v1/profiles",
    });
  });

  it("reports network errors and rethrows them", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const events: OpsErrorEvent[] = [];
    setOpsErrorSink((event) => events.push(event));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("fetch failed");
      })
    );

    await expect(
      supabaseLoggingFetch(`${BASE}/rest/v1/classes`)
    ).rejects.toThrow("fetch failed");
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      level: "error",
      source: "database",
      message: "Network error: fetch failed",
    });
  });

  it("does not report successful responses", async () => {
    const sink = vi.fn();
    setOpsErrorSink(sink);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("[]", { status: 200 })));

    await supabaseLoggingFetch(`${BASE}/rest/v1/classes`);
    expect(sink).not.toHaveBeenCalled();
  });
});
