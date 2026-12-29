import { afterEach, describe, expect, it, vi } from "vitest";
import {
  logOpsError,
  logOpsInfo,
  logOpsWarn,
  reportOpsEvent,
  setOpsErrorSink,
  type OpsErrorEvent,
} from "@/lib/ops/logger";

describe("ops logger sink forwarding", () => {
  afterEach(() => {
    setOpsErrorSink(null);
    vi.restoreAllMocks();
  });

  function captureSink() {
    const events: OpsErrorEvent[] = [];
    setOpsErrorSink((event) => events.push(event));
    return events;
  }

  it("is console-only when no sink is registered", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => logOpsError("scope", new Error("x"))).not.toThrow();
    expect(consoleError).toHaveBeenCalledOnce();
  });

  it("forwards errors with name, stack, code, digest and context", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const events = captureSink();
    const error = Object.assign(new Error("db down"), { code: "57P01" });

    logOpsError("svc.op", error, { digest: "abc", classId: "c1" }, {
      source: "server_action",
      userId: "u1",
    });

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      level: "error",
      source: "server_action",
      scope: "svc.op",
      message: "db down",
      errorName: "Error",
      errorCode: "57P01",
      digest: "abc",
      userId: "u1",
      metadata: { digest: "abc", classId: "c1" },
    });
    expect(events[0]?.stack).toContain("db down");
  });

  it("downgrades permission denials to warnings", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const events = captureSink();
    logOpsError("loader", new Error("Unauthorized."));
    expect(events[0]?.level).toBe("warning");
  });

  it("forwards warnings but not info", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    const events = captureSink();
    logOpsWarn("auth.login", "Invalid credentials", { ip: "1.2.3.4" });
    logOpsInfo("x", "hello");
    expect(events).toEqual([
      expect.objectContaining({
        level: "warning",
        source: "server",
        scope: "auth.login",
        message: "Invalid credentials",
      }),
    ]);
  });

  it("serializes non-Error throwables", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const events = captureSink();
    logOpsError("a", "plain string");
    logOpsError("b", { message: "object message" });
    expect(events.map((e) => e.message)).toEqual([
      "plain string",
      "object message",
    ]);
  });

  it("never throws when the sink throws", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    setOpsErrorSink(() => {
      throw new Error("sink broke");
    });
    expect(() =>
      reportOpsEvent({ level: "error", source: "server", scope: "s", message: "m" })
    ).not.toThrow();
    expect(consoleError).toHaveBeenCalled();
  });
});
