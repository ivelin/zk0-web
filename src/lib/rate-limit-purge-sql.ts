export const PURGE_STALE_RATE_LIMITS_SQL =
  "delete from newsletter_rate_limits where window_start < now() - interval '24 hours'";
