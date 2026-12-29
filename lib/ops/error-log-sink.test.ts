import { beforeEach, describe, expect, it } from "vitest";
import {
  __resetErrorLogSinkStateForTests,
  buildErrorLogInsert,
  ERROR_LOG_DEDUPE_WINDOW_MS,
  ERROR_LOG_MAX_EVENTS_PER_MINUTE,
  sanitizeErrorLogMetadata,
  shouldPersistErrorLog,
} from "@/lib/ops/error-log-sink";

describe("buildErrorLogInsert", () => {
  it("maps an ops event to an error_logs row", () => {
    const row = buildErrorLogInsert({
      level: "error",
      source: "server_action",
      scope: "runManagerAction[students.update]",
      message: "boom",
      errorName: "Error",
      stack: "Error: boom\n    at x",
      method: "post",
      statusCode: 500,
      userId: "11111111-2222-3333-4444-555555555555",
      metadata: { classId: "c1" },
    });

    expect(row).toMatchObject({
      level: "error",
      source: "server_action",
      scope: "runManagerAction[students.update]",
      message: "boom",
      error_name: "Error",
      method: "POST",
      status_code: 500,
      user_id: "11111111-2222-3333-4444-555555555555",
      metadata: { classId: "c1" },
    });
  });

  it("drops invalid user ids and falls back on unknown level/source", () => {
    const row = buildErrorLogInsert({
      level: "fatal" as never,
      source: "nowhere" as never,
      scope: "",
      message: "",
      userId: "not-a-uuid",
    });
    expect(row.level).toBe("error");
    expect(row.source).toBe("server");
    expect(row.scope).toBe("unknown");
    expect(row.message).toBe("Unknown error");
    expect(row.user_id).toBeNull();
  });

  it("truncates very long messages and stacks", () => {
    const row = buildErrorLogInsert({
      level: "error",
      source: "server",
      scope: "s",
      message: "m".repeat(5_000),
      stack: "s".repeat(20_000),
    });
    expect(row.message?.length).toBe(2_000);
    expect(row.stack?.length).toBe(8_000);
  });
});

describe("sanitizeErrorLogMetadata", () => {
  it("redacts secret-looking keys at any depth", () => {
    expect(
      sanitizeErrorLogMetadata({
        email: "a@b.c",
        password: "hunter2",
        nested: { access_token: "t", ok: 1 },
      })
    ).toEqual({
      email: "a@b.c",
      password: "[redacted]",
      nested: { access_token: "[redacted]", ok: 1 },
    });
  });

  it("handles circular references and errors", () => {
    const value: Record<string, unknown> = { a: 1 };
    value.self = value;
    value.err = new Error("inner");
    expect(sanitizeErrorLogMetadata(value)).toEqual({
      a: 1,
      self: "[circular]",
      err: { name: "Error", message: "inner" },
    });
  });

  it("returns null for empty metadata and caps oversized payloads", () => {
    expect(sanitizeErrorLogMetadata(null)).toBeNull();
    expect(sanitizeErrorLogMetadata({})).toBeNull();
    const big = Object.fromEntries(
      Array.from({ length: 50 }, (_, i) => [`k${i}`, "x".repeat(500)])
    );
    expect(sanitizeErrorLogMetadata(big)).toMatchObject({ truncated: true });
  });
});

describe("shouldPersistErrorLog", () => {
  beforeEach(() => {
    __resetErrorLogSinkStateForTests();
  });

  const row = (message: string) =>
    buildErrorLogInsert({
      level: "error",
      source: "server",
      scope: "test",
      message,
    });

  it("dedupes identical events inside the window", () => {
    const now = 1_000_000;
    expect(shouldPersistErrorLog(row("same"), now)).toBe(true);
    expect(shouldPersistErrorLog(row("same"), now + 1_000)).toBe(false);
    expect(shouldPersistErrorLog(row("other"), now + 1_000)).toBe(true);
    expect(
      shouldPersistErrorLog(row("same"), now + ERROR_LOG_DEDUPE_WINDOW_MS + 1)
    ).toBe(true);
  });

  it("caps distinct events per minute", () => {
    const now = 5_000_000;
    for (let i = 0; i < ERROR_LOG_MAX_EVENTS_PER_MINUTE; i += 1) {
      expect(shouldPersistErrorLog(row(`e${i}`), now)).toBe(true);
    }
    expect(shouldPersistErrorLog(row("overflow"), now)).toBe(false);
    // New minute window resets the cap.
    expect(shouldPersistErrorLog(row("overflow"), now + 60_000)).toBe(true);
  });
});
