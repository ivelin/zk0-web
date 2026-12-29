import { setPool } from "@/lib/db";

type Sub = {
  id: string;
  email: string;
  status: string;
  confirm_token_hash: string | null;
  confirm_token_expires_at: Date | null;
  unsubscribe_token_hash: string | null;
  confirmed_at: Date | null;
  unsubscribed_at: Date | null;
};

type Rate = { ip_hash: string; window_start: string; request_count: number };

export const mem = {
  subs: [] as Sub[],
  rates: [] as Rate[],
  queries: [] as { text: string; params?: unknown[] }[],
  purgeThrows: false,
};

function rowCount(n: number) {
  return { rowCount: n, rows: [] as unknown[], command: "UPDATE", oid: 0, fields: [] };
}

export function resetMem() {
  mem.subs.length = 0;
  mem.rates.length = 0;
  mem.queries.length = 0;
  mem.purgeThrows = false;
}

function handleQuery(text: string, params: unknown[] = []) {
  mem.queries.push({ text, params });
  const sql = text.replace(/\s+/g, " ").trim().toLowerCase();

  if (sql.startsWith("delete from newsletter_rate_limits")) {
    if (mem.purgeThrows) {
      throw new Error("purge failed");
    }
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const kept: Rate[] = [];
    let deleted = 0;
    for (const row of mem.rates) {
      if (new Date(row.window_start).getTime() < cutoff) {
        deleted += 1;
      } else {
        kept.push(row);
      }
    }
    mem.rates.length = 0;
    mem.rates.push(...kept);
    return { ...rowCount(deleted), command: "DELETE" };
  }

  if (sql.startsWith("insert into newsletter_rate_limits")) {
    const ip = String(params[0]);
    const start = String(params[1]);
    const existing = mem.rates.find(
      (r) => r.ip_hash === ip && r.window_start === start,
    );
    if (!existing) {
      mem.rates.push({ ip_hash: ip, window_start: start, request_count: 1 });
      return { ...rowCount(1), rows: [{ request_count: 1 }] };
    }
    existing.request_count += 1;
    return { ...rowCount(1), rows: [{ request_count: existing.request_count }] };
  }

  if (sql.startsWith("insert into newsletter_subscribers")) {
    const email = String(params[0]);
    const confirmHash = String(params[1]);
    const expires = new Date(String(params[2]));
    const unsubHash = String(params[3]);
    const found = mem.subs.find((s) => s.email === email);
    if (!found) {
      mem.subs.push({
        id: "id-1",
        email,
        status: "pending",
        confirm_token_hash: confirmHash,
        confirm_token_expires_at: expires,
        unsubscribe_token_hash: unsubHash,
        confirmed_at: null,
        unsubscribed_at: null,
      });
    } else {
      if (found.status !== "confirmed") found.status = "pending";
      found.confirm_token_hash = confirmHash;
      found.confirm_token_expires_at = expires;
      found.unsubscribe_token_hash = unsubHash;
      found.unsubscribed_at = null;
    }
    return rowCount(1);
  }

  if (sql.startsWith("update newsletter_subscribers") && sql.includes("status = 'confirmed'")) {
    const hash = String(params[0]);
    const now = new Date();
    const row = mem.subs.find(
      (s) =>
        s.confirm_token_hash === hash &&
        s.status === "pending" &&
        s.confirm_token_expires_at &&
        s.confirm_token_expires_at > now,
    );
    if (!row) return rowCount(0);
    row.status = "confirmed";
    row.confirmed_at = now;
    row.confirm_token_hash = null;
    row.confirm_token_expires_at = null;
    return rowCount(1);
  }

  if (sql.startsWith("update newsletter_subscribers") && sql.includes("unsubscribed")) {
    const hash = String(params[0]);
    const row = mem.subs.find(
      (s) => s.unsubscribe_token_hash === hash || s.confirm_token_hash === hash,
    );
    if (!row) return rowCount(0);
    row.status = "unsubscribed";
    row.unsubscribed_at = new Date();
    return rowCount(1);
  }

  if (sql.startsWith("select 1 from newsletter_subscribers")) {
    const hash = String(params[0]);
    const now = new Date();
    const row = mem.subs.find(
      (s) =>
        s.confirm_token_hash === hash &&
        s.status === "pending" &&
        s.confirm_token_expires_at &&
        s.confirm_token_expires_at > now,
    );
    return rowCount(row ? 1 : 0);
  }

  throw new Error(`Unhandled SQL: ${sql.slice(0, 120)}`);
}

export function installMockDb() {
  resetMem();
  const query = async (text: string, params?: unknown[]) =>
    handleQuery(text, params);
  setPool({
    query,
    connect: async () => ({
      query,
      release: () => undefined,
    }),
  } as never);
}
