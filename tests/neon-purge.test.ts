import { beforeEach, describe, expect, it, vi } from "vitest";
import { PURGE_STALE_RATE_LIMITS_SQL } from "@/lib/rate-limit-purge-sql";

const parseTriggerDelivery = vi.fn();
const attachDatabasePool = vi.fn();
const query = vi.fn();

vi.mock("@neon/functions/triggers", () => ({
  parseTriggerDelivery: (...args: unknown[]) => parseTriggerDelivery(...args),
}));

vi.mock("@neon/functions", () => ({
  attachDatabasePool: (...args: unknown[]) => attachDatabasePool(...args),
}));

vi.mock("pg", () => ({
  Pool: class {
    query = (...args: unknown[]) => query(...args);
  },
}));

process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgres://zk0:zk0@127.0.0.1:5432/zk0_web";

const { default: handler } = await import("../neon/purge/index");

beforeEach(() => {
  parseTriggerDelivery.mockReset();
  query.mockReset();
});

describe("neon purge handler", () => {
  it("returns 401 when the trigger header is missing", async () => {
    parseTriggerDelivery.mockResolvedValue({
      ok: false,
      error: "missing_header",
    });
    const res = await handler(new Request("https://fn.example/"));
    expect(res.status).toBe(401);
    expect(query).not.toHaveBeenCalled();
  });

  it("returns 400 when the trigger body is invalid", async () => {
    parseTriggerDelivery.mockResolvedValue({
      ok: false,
      error: "invalid_body",
    });
    const res = await handler(new Request("https://fn.example/"));
    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it("runs the shared delete and returns the count for a valid delivery", async () => {
    parseTriggerDelivery.mockResolvedValue({
      ok: true,
      invocation: { type: "schedule" },
    });
    query.mockResolvedValue({ rowCount: 4, rows: [] });
    const res = await handler(new Request("https://fn.example/"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: 4 });
    expect(query).toHaveBeenCalledWith(PURGE_STALE_RATE_LIMITS_SQL);
    expect(attachDatabasePool).toHaveBeenCalled();
  });
});
