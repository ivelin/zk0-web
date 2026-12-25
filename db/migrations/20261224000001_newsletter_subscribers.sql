-- migrate:up

create table newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  status text not null check (status in ('pending', 'confirmed', 'unsubscribed')),
  confirm_token_hash text,
  confirm_token_expires_at timestamptz,
  unsubscribe_token_hash text,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table newsletter_rate_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 1,
  primary key (ip_hash, window_start)
);

-- migrate:down

drop table if exists newsletter_rate_limits;
drop table if exists newsletter_subscribers;
