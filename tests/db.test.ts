import { afterEach, describe, expect, it } from "vitest";
import { getPool, query, setPool } from "@/lib/db";

afterEach(() => {
  setPool(null);
  delete process.env.DATABASE_URL;
});

describe("db", () => {
  it("requires DATABASE_URL", () => {
    delete process.env.DATABASE_URL;
    expect(() => getPool()).toThrow(/DATABASE_URL/);
  });

  it("reuses the pool and query helper", async () => {
    process.env.DATABASE_URL = "postgres://zk0:zk0@localhost:5432/zk0_web";
    const a = getPool();
    const b = getPool();
    expect(a).toBe(b);
    setPool({
      query: async () => ({
        rows: [{ ok: 1 }],
        rowCount: 1,
        command: "SELECT",
        oid: 0,
        fields: [],
      }),
    } as never);
    const result = await query("select 1");
    expect(result.rows[0]).toEqual({ ok: 1 });
  });
});
