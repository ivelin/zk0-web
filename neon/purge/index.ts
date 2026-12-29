import { Pool } from "pg";
import { attachDatabasePool } from "@neon/functions";
import { parseTriggerDelivery } from "@neon/functions/triggers";
import { PURGE_STALE_RATE_LIMITS_SQL } from "../../src/lib/rate-limit-purge-sql";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
});
attachDatabasePool(pool);

export default async function handler(request: Request): Promise<Response> {
  const parsed = await parseTriggerDelivery(request);
  if (!parsed.ok) {
    const status = parsed.error === "invalid_body" ? 400 : 401;
    return new Response(parsed.error, { status });
  }
  const result = await pool.query(PURGE_STALE_RATE_LIMITS_SQL);
  return Response.json({ deleted: result.rowCount ?? 0 });
}
