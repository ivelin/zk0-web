import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installMockDb, mem } from "./helpers/mock-db";
import {
  checkRateLimit,
  purgeStaleRateLimits,
  subscribe,
} from "@/lib/newsletter";
import { GET as purgeCronGet } from "@/app/api/cron/purge-rate-limits/route";
import { clearMockEmails } from "@/lib/email";

beforeEach(() => {
  installMockDb();
  clearMockEmails();
  process.env.EMAIL_MODE = "mock";
});

afterEach(() => {
  delete process.env.CRON_SECRET;
});

describe("purgeStaleRateLimits", () => {
  it("deletes rows whose window_start is older than 24 hours", async () => {
    const stale = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString();
    const fresh = new Date().toISOString();
    mem.rates.push(
      { ip_hash: "old", window_start: stale, request_count: 3 },
      { ip_hash: "new", window_start: fresh, request_count: 1 },
    );
    const deleted = await purgeStaleRateLimits();
    expect(deleted).toBe(1);
    expect(mem.rates).toHaveLength(1);
    expect(mem.rates[0]!.ip_hash).toBe("new");
  });

  it("returns zero when nothing is stale", async () => {
    mem.rates.push({
      ip_hash: "new",
      window_start: new Date().toISOString(),
      request_count: 1,
    });
    expect(await purgeStaleRateLimits()).toBe(0);
    expect(mem.rates).toHaveLength(1);
  });
});

describe("checkRateLimit", () => {
  it("calls purgeStaleRateLimits before the upsert", async () => {
    await checkRateLimit("1.2.3.4");
    const sql = mem.queries.map((q) => q.text.replace(/\s+/g, " ").trim());
    const purgeIdx = sql.findIndex((s) =>
      s.toLowerCase().startsWith("delete from newsletter_rate_limits"),
    );
    const insertIdx = sql.findIndex((s) =>
      s.toLowerCase().startsWith("insert into newsletter_rate_limits"),
    );
    expect(purgeIdx).toBeGreaterThanOrEqual(0);
    expect(insertIdx).toBeGreaterThan(purgeIdx);
  });

  it("lets subscribe succeed when purge throws", async () => {
    mem.purgeThrows = true;
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await subscribe("ok@zk0.bot", "", "203.0.113.9");
    expect(res).toEqual({ success: true, pending: true });
    expect(mem.subs).toHaveLength(1);
    expect(mem.subs[0]!.email).toBe("ok@zk0.bot");
    expect(log).toHaveBeenCalled();
    const logged = log.mock.calls.flat().map(String).join(" ");
    expect(logged).not.toMatch(/203\.0\.113\.9/);
    log.mockRestore();
  });
});

describe("GET /api/cron/purge-rate-limits/", () => {
  it("returns 401 when CRON_SECRET is set and Authorization is missing", async () => {
    process.env.CRON_SECRET = "s3cret";
    const res = await purgeCronGet(new Request("https://zk0.bot/api/cron/purge-rate-limits/"));
    expect(res.status).toBe(401);
  });

  it("returns 401 when CRON_SECRET is set and the bearer token is wrong", async () => {
    process.env.CRON_SECRET = "s3cret";
    const res = await purgeCronGet(
      new Request("https://zk0.bot/api/cron/purge-rate-limits/", {
        headers: { Authorization: "Bearer nope" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("purges and returns the deleted count when the bearer token matches", async () => {
    process.env.CRON_SECRET = "s3cret";
    mem.rates.push({
      ip_hash: "old",
      window_start: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      request_count: 2,
    });
    const res = await purgeCronGet(
      new Request("https://zk0.bot/api/cron/purge-rate-limits/", {
        headers: { Authorization: "Bearer s3cret" },
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: 1 });
  });

  it("returns 401 when CRON_SECRET is unset", async () => {
    delete process.env.CRON_SECRET;
    const res = await purgeCronGet(
      new Request("https://zk0.bot/api/cron/purge-rate-limits/"),
    );
    expect(res.status).toBe(401);
  });

  it("returns 401 when CRON_SECRET is empty", async () => {
    process.env.CRON_SECRET = "";
    const res = await purgeCronGet(
      new Request("https://zk0.bot/api/cron/purge-rate-limits/", {
        headers: { Authorization: "Bearer " },
      }),
    );
    expect(res.status).toBe(401);
  });
});
