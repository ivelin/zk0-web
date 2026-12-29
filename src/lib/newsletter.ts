import type { PoolClient } from "pg";
import { query, withClient } from "./db";
import { generateToken, hashIp, isValidEmail, sha256 } from "./crypto";
import { confirmationEmail, sendEmail } from "./email";
import { PURGE_STALE_RATE_LIMITS_SQL } from "./rate-limit-purge-sql";

export const RATE_LIMIT_MAX = 5;
export const RATE_WINDOW_MS = 15 * 60 * 1000;

export type SubscribeResult =
  | { success: true; pending: true; rateLimited?: false }
  | { success: false; error: string; status: number };

function windowStart(now = Date.now()): Date {
  const ms = Math.floor(now / RATE_WINDOW_MS) * RATE_WINDOW_MS;
  return new Date(ms);
}

export async function purgeStaleRateLimits(): Promise<number> {
  const result = await query(PURGE_STALE_RATE_LIMITS_SQL);
  return result.rowCount ?? 0;
}

export async function checkRateLimit(
  ip: string,
  now = Date.now(),
): Promise<boolean> {
  try {
    await purgeStaleRateLimits();
  } catch {
    console.error("Failed to purge stale newsletter rate limits");
  }
  const ipHash = hashIp(ip || "unknown");
  const start = windowStart(now);
  const updated = await query<{ request_count: number }>(
    `insert into newsletter_rate_limits (ip_hash, window_start, request_count)
     values ($1, $2, 1)
     on conflict (ip_hash, window_start)
     do update set request_count = newsletter_rate_limits.request_count + 1
     returning request_count`,
    [ipHash, start.toISOString()],
  );
  return (updated.rows[0]?.request_count ?? 1) <= RATE_LIMIT_MAX;
}

export async function subscribe(
  emailRaw: string,
  website: string | undefined,
  ip: string,
): Promise<SubscribeResult> {
  if (website && website.trim() !== "") {
    return { success: true, pending: true };
  }
  const allowed = await checkRateLimit(ip);
  if (!allowed) {
    return { success: false, error: "Too many requests", status: 429 };
  }
  const email = emailRaw.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { success: false, error: "Invalid email", status: 400 };
  }
  const confirmToken = generateToken();
  const unsubToken = generateToken();
  const confirmHash = sha256(confirmToken);
  const unsubHash = sha256(unsubToken);
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await withClient(async (client: PoolClient) => {
    await client.query(
      `insert into newsletter_subscribers
        (email, status, confirm_token_hash, confirm_token_expires_at, unsubscribe_token_hash, updated_at)
       values ($1, 'pending', $2, $3, $4, now())
       on conflict (email) do update set
         status = case
           when newsletter_subscribers.status = 'confirmed' then newsletter_subscribers.status
           else 'pending'
         end,
         confirm_token_hash = excluded.confirm_token_hash,
         confirm_token_expires_at = excluded.confirm_token_expires_at,
         unsubscribe_token_hash = excluded.unsubscribe_token_hash,
         unsubscribed_at = null,
         updated_at = now()`,
      [email, confirmHash, expires.toISOString(), unsubHash],
    );
  });

  await sendEmail(confirmationEmail(email, confirmToken, unsubToken));
  return { success: true, pending: true };
}

export async function confirmToken(token: string): Promise<boolean> {
  if (!token) return false;
  const hash = sha256(token);
  const result = await query(
    `update newsletter_subscribers
     set status = 'confirmed',
         confirmed_at = now(),
         confirm_token_hash = null,
         confirm_token_expires_at = null,
         updated_at = now()
     where confirm_token_hash = $1
       and confirm_token_expires_at > now()
       and status = 'pending'`,
    [hash],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function unsubscribeToken(token: string): Promise<boolean> {
  if (!token) return false;
  const hash = sha256(token);
  const result = await query(
    `update newsletter_subscribers
     set status = 'unsubscribed',
         unsubscribed_at = now(),
         updated_at = now()
     where unsubscribe_token_hash = $1
        or confirm_token_hash = $1`,
    [hash],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function lookupConfirmToken(token: string): Promise<boolean> {
  if (!token) return false;
  const hash = sha256(token);
  const result = await query(
    `select 1 from newsletter_subscribers
     where confirm_token_hash = $1
       and confirm_token_expires_at > now()
       and status = 'pending'`,
    [hash],
  );
  return (result.rowCount ?? 0) > 0;
}
