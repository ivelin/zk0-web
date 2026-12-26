# Contributing to zk0-web

This repo ships the zk0.bot website. Keep changes limited to the Next.js app, `dbmate` migrations, tests, and web assets.

## Rules

- Use stock Postgres 16+ via `DATABASE_URL` and the `pg` driver. Do not add `@supabase/supabase-js` on data or newsletter paths.
- Apply schema only through `dbmate` migrations. Use `gen_random_uuid()` (no vendor extensions).
- Do not share pirin.ai environment variables, databases, or API keys with this app.
- Preserve legacy URLs (200 or a single 308 hop). Keep `/get-zk0bot.sh` as `text/plain`.
- Leave the homepage footer copyright line unchanged unless Doc 08 clearance says otherwise.

## Checks

```bash
npm test
npm run build
```

Newsletter flows should be tested with `EMAIL_MODE=mock`.
